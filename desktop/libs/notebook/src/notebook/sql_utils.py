#!/usr/bin/env python
# Licensed to Cloudera, Inc. under one
# or more contributor license agreements.  See the NOTICE file
# distributed with this work for additional information
# regarding copyright ownership.  Cloudera, Inc. licenses this file
# to you under the Apache License, Version 2.0 (the
# "License"); you may not use this file except in compliance
# with the License.  You may obtain a copy of the License at
#
#     http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing, software
# distributed under the License is distributed on an "AS IS" BASIS,
# WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
# See the License for the specific language governing permissions and
# limitations under the License.

import bisect
import os
import re
import hashlib
from io import StringIO as string_io


# Note: Might be replaceable by sqlparse.split
def get_statements(hql_query, dialect=None):
  if dialect != 'oracle':
    hql_query = strip_trailing_semicolon(hql_query)
  hql_query_sio = string_io(hql_query)

  statements = []
  for (start_row, start_col), (end_row, end_col), statement in split_statements(hql_query_sio.read(), dialect):
    if dialect == 'oracle':
      statement = statement.rstrip()
    else:
      statement = strip_trailing_semicolon(statement.rstrip())
    statements.append({
      'start': {
        'row': start_row,
        'column': start_col
      },
      'end': {
        'row': end_row,
        'column': end_col
      },
      'statement': statement
    })
  return statements


def get_current_statement(snippet):
  # Multiquery, if not first statement or arrived to the last query
  should_close = False
  handle = snippet['result'].get('handle', {})
  statement_id = handle.get('statement_id', 0)
  statements_count = handle.get('statements_count', 1)

  statements = get_statements(snippet['statement'], snippet['dialect'] if 'dialect' in snippet else None)

  statement_id = min(statement_id, len(statements) - 1)  # In case of removal of statements
  previous_statement_hash = compute_statement_hash(statements[statement_id]['statement'])
  non_edited_statement = previous_statement_hash == handle.get('previous_statement_hash') or not handle.get('previous_statement_hash')

  if handle.get('has_more_statements'):
    should_close = True
    if non_edited_statement:
      statement_id += 1
  else:
    if non_edited_statement:
      statement_id = 0

  if statements_count != len(statements):
    statement_id = min(statement_id, len(statements) - 1)

  resp = {
    'statement_id': statement_id,
    'has_more_statements': statement_id < len(statements) - 1,
    'statements_count': len(statements),
    'previous_statement_hash': compute_statement_hash(statements[statement_id]['statement'])
  }

  resp.update(statements[statement_id])
  return should_close, resp


def compute_statement_hash(statement):
  return hashlib.sha224(statement.encode()).hexdigest()


def split_statements(hql, dialect=None):
  """
  Split statements at semicolons ignoring the ones inside quotes and comments.
  The comment symbols that come inside quotes should be ignored.
  """
  if dialect == 'oracle':
    return _split_oracle_statements(hql)

  statements = []
  current = ''
  prev = ''
  between_quotes = None
  is_comment = None
  start_row = 0
  start_col = 0
  end_row = 0
  end_col = len(hql) - 1

  if hql.find(';') in (-1, len(hql) - 1) or dialect == 'hplsql':
    return [((start_row, start_col), (end_row, end_col), hql)]

  lines = hql.splitlines()

  for row, line in enumerate(lines):
    end_col = 0
    end_row = row

    if start_row == row and line.strip() == '':  # ignore leading whitespace rows
      start_row += 1
    elif current.strip() == '':  # reset start_row
      start_row = row
      start_col = 0

    for col, c in enumerate(line):
      current += c

      if c in ('"', "'") and prev != '\\' and is_comment is None:
        if between_quotes == c:
          between_quotes = None
        elif between_quotes is None:
          between_quotes = c
      elif c == '-' and prev == '-' and between_quotes is None and is_comment is None:
        is_comment = True
      elif c == ';':
        if between_quotes is None and is_comment is None:
          current = current.strip()
          # Strip off the trailing semicolon
          current = current[:-1]
          if len(current) > 1:
            statements.append(((start_row, start_col), (row, col + 1), current))
            start_col = col + 1
          current = ''
      # This character holds no significance if it was escaped within a string
      if prev == '\\' and between_quotes is not None:
        c = ''
      prev = c
      end_col = col

    is_comment = None
    prev = os.linesep

    if current != '':
      current += os.linesep

  if current and current != ';':
    current = current.strip()
    statements.append(((start_row, start_col), (end_row, end_col + 1), current))

  return statements


_ORACLE_CREATE_BLOCK_TARGETS = ('PROCEDURE', 'FUNCTION', 'TRIGGER', 'PACKAGE')
_ORACLE_CREATE_MODIFIER_WORDS = (
  'OR',
  'REPLACE',
  'EDITIONABLE',
  'NONEDITIONABLE',
  'EDITIONING',
  'FORCE',
  'PUBLIC',
  'GLOBAL',
  'SHARDED',
  'DUPLICATED',
  'COMPOUND',
)
_ORACLE_Q_QUOTE_CLOSERS = {'[': ']', '{': '}', '(': ')', '<': '>'}


def _is_oracle_word_char(c):
  return c.isalnum() or c in ('_', '$', '#')


def _consume_single_quoted(hql, quote_index):
  i = quote_index + 1
  n = len(hql)
  while i < n:
    if hql[i] == "'":
      if i + 1 < n and hql[i + 1] == "'":
        i += 2
        continue
      return i + 1
    i += 1
  return n


def _consume_q_quote(hql, q_index):
  n = len(hql)
  if q_index + 1 >= n or hql[q_index + 1] != "'":
    return q_index + 1
  if q_index + 2 >= n:
    return n
  opener = hql[q_index + 2]
  closer = _ORACLE_Q_QUOTE_CLOSERS.get(opener, opener)
  i = q_index + 3
  while i < n:
    if hql[i] == closer and i + 1 < n and hql[i + 1] == "'":
      return i + 2
    i += 1
  return n


def _consume_double_quoted(hql, quote_index):
  i = quote_index + 1
  n = len(hql)
  while i < n:
    if hql[i] == '"':
      if i + 1 < n and hql[i + 1] == '"':
        i += 2
        continue
      return i + 1
    i += 1
  return n


def _is_standalone_slash(hql, index, line_starts=None):
  if line_starts is None:
    line_starts = _build_line_starts(hql)
  line_start = line_starts[bisect.bisect_right(line_starts, index) - 1]
  i = index - 1
  while i >= line_start:
    if not hql[i].isspace():
      return False
    i -= 1
  n = len(hql)
  i = index + 1
  while i < n and hql[i] not in ('\r', '\n'):
    if not hql[i].isspace():
      return False
    i += 1
  return True


def _tokenize_oracle(hql, line_starts=None):
  tokens = []
  if line_starts is None:
    line_starts = _build_line_starts(hql)
  n = len(hql)
  i = 0
  while i < n:
    c = hql[i]
    if c.isspace():
      i += 1
      continue

    if c == '-' and i + 1 < n and hql[i + 1] == '-':
      start = i
      i += 2
      while i < n and hql[i] not in ('\r', '\n'):
        i += 1
      tokens.append(('comment', start, i, ''))
      continue

    if c == '/' and i + 1 < n and hql[i + 1] == '*':
      start = i
      i += 2
      while i + 1 < n and not (hql[i] == '*' and hql[i + 1] == '/'):
        i += 1
      if i + 1 < n:
        i += 2
      else:
        i = n
      tokens.append(('comment', start, i, ''))
      continue

    if c in ('q', 'Q') and i + 1 < n and hql[i + 1] == "'":
      end = _consume_q_quote(hql, i)
      tokens.append(('literal', i, end, ''))
      i = end
      continue

    if c in ('n', 'N'):
      if i + 1 < n and hql[i + 1] == "'":
        end = _consume_single_quoted(hql, i + 1)
        tokens.append(('literal', i, end, ''))
        i = end
        continue
      if i + 2 < n and hql[i + 1] in ('q', 'Q') and hql[i + 2] == "'":
        end = _consume_q_quote(hql, i + 1)
        tokens.append(('literal', i, end, ''))
        i = end
        continue

    if c == "'":
      end = _consume_single_quoted(hql, i)
      tokens.append(('literal', i, end, ''))
      i = end
      continue

    if c == '"':
      end = _consume_double_quoted(hql, i)
      tokens.append(('literal', i, end, ''))
      i = end
      continue

    if c == ';':
      tokens.append(('semicolon', i, i + 1, ''))
      i += 1
      continue

    if c == '/':
      if _is_standalone_slash(hql, i, line_starts):
        tokens.append(('slash_line', i, i + 1, ''))
      else:
        tokens.append(('other', i, i + 1, ''))
      i += 1
      continue

    if _is_oracle_word_char(c):
      start = i
      i += 1
      while i < n and _is_oracle_word_char(hql[i]):
        i += 1
      tokens.append(('word', start, i, hql[start:i].upper()))
      continue

    tokens.append(('other', i, i + 1, ''))
    i += 1

  return tokens


def _next_word_token(tokens, index):
  j = index + 1
  while j < len(tokens):
    token_type, _, _, value = tokens[j]
    if token_type == 'comment':
      j += 1
      continue
    if token_type == 'word':
      return value, j
    return None, None
  return None, None


def _classify_oracle_statement(words):
  first = words[0]
  if first in ('DECLARE', 'BEGIN'):
    return 'block', None
  if first != 'CREATE':
    return 'sql', None

  index = 1
  while index < len(words) and words[index] in _ORACLE_CREATE_MODIFIER_WORDS:
    index += 1
  if index >= len(words):
    return None, None

  target = words[index]
  if target == 'TYPE':
    if index + 1 >= len(words):
      return None, None
    if words[index + 1] == 'BODY':
      return 'block', 'TYPE'
    return 'sql', None
  if target in _ORACLE_CREATE_BLOCK_TARGETS:
    return 'block', target
  return 'sql', None


def _build_line_starts(hql):
  starts = [0]
  i = 0
  n = len(hql)
  while i < n:
    if hql[i] == '\r':
      i += 2 if i + 1 < n and hql[i + 1] == '\n' else 1
      starts.append(i)
    elif hql[i] == '\n':
      i += 1
      starts.append(i)
    else:
      i += 1
  return starts


def _index_to_position(line_starts, index):
  row = bisect.bisect_right(line_starts, index) - 1
  return row, index - line_starts[row]


def _split_oracle_statements(hql):
  line_starts = _build_line_starts(hql)
  tokens = _tokenize_oracle(hql, line_starts)
  if not tokens:
    return [((0, 0), (0, len(hql) - 1), hql)]

  statements = []

  stmt_start = None
  pending_start = None
  kind = None
  leading_words = []
  stack = []
  construct_stack = []
  block_ended = False
  paren_depth = 0
  external_unit = False
  call_trigger = False
  skip_label_until_pos = None
  trigger_header_pending = False

  def reset_statement():
    nonlocal stmt_start, pending_start, kind, leading_words, stack, construct_stack
    nonlocal block_ended, paren_depth, external_unit, call_trigger, trigger_header_pending
    stmt_start = None
    pending_start = None
    kind = None
    leading_words = []
    stack = []
    construct_stack = []
    block_ended = False
    paren_depth = 0
    external_unit = False
    call_trigger = False
    trigger_header_pending = False

  def add_statement(content, end_index):
    start_row, start_col = _index_to_position(line_starts, stmt_start)
    end_row, end_col = _index_to_position(line_starts, end_index)
    statements.append(((start_row, start_col), (end_row, end_col), content))

  token_index = 0
  token_count = len(tokens)
  while token_index < token_count:
    token_type, start, end, value = tokens[token_index]
    token_index += 1

    if skip_label_until_pos is not None and start < skip_label_until_pos:
      continue
    skip_label_until_pos = None

    if token_type == 'slash_line':
      if stmt_start is not None:
        content = hql[stmt_start:start].rstrip()
        if content:
          add_statement(content, stmt_start + len(content))
      reset_statement()
      continue

    if token_type == 'comment':
      if stmt_start is None and pending_start is None:
        pending_start = start
      continue

    if stmt_start is None and (
      token_type in ('word', 'literal')
      or (token_type == 'other' and hql[start] in ('(', '<'))
    ):
      stmt_start = pending_start if pending_start is not None else start
      pending_start = None

    if token_type == 'semicolon':
      if kind == 'block' and not block_ended:
        top = stack[-1] if stack else None
        if top and top['kind'] == 'subprogram' and not top['inBody']:
          if not top['sawIsAs'] or external_unit:
            stack.pop()
          continue
        if not top and (external_unit or call_trigger):
          block_ended = True
        else:
          continue
      if stmt_start is None:
        content = ''
      elif kind == 'block' and block_ended:
        content = hql[stmt_start:end].rstrip()
      else:
        content = hql[stmt_start:start].rstrip()
      if content:
        add_statement(content, end)
      reset_statement()
      continue

    if token_type != 'word':
      if hql[start] == '(':
        paren_depth += 1
      elif hql[start] == ')':
        paren_depth = max(0, paren_depth - 1)
      # Skip a leading PL/SQL label, e.g. <<outer>> BEGIN ... END;
      if (
        kind is None
        and not leading_words
        and token_type == 'other'
        and hql[start:start + 2] == '<<'
      ):
        close = hql.find('>>', start + 2)
        if close != -1:
          skip_label_until_pos = close + 2
      continue

    word = value
    block_start_word = False

    if kind is None:
      leading_words.append(word)
      kind, block_target = _classify_oracle_statement(leading_words)
      if kind == 'block':
        block_start_word = block_target is not None
        if block_start_word and block_target == 'TRIGGER':
          if 'COMPOUND' in leading_words[:-1]:
            stack.append({'kind': 'unit'})
          else:
            trigger_header_pending = True
      else:
        continue

    if kind != 'block':
      continue

    if word == 'COMPOUND' and trigger_header_pending:
      next_word, next_index = _next_word_token(tokens, token_index - 1)
      if next_word == 'TRIGGER':
        trigger_header_pending = False
        stack.append({'kind': 'unit'})
        token_index = next_index + 1
      continue
    elif word == 'CALL' and trigger_header_pending:
      trigger_header_pending = False
      call_trigger = True
    elif word == 'BEGIN':
      trigger_header_pending = False
      external_unit = False
      call_trigger = False
      top = stack[-1] if stack else None
      if top and top['kind'] == 'subprogram' and not top['inBody']:
        top['inBody'] = True
      elif not top:
        stack.append({'kind': 'mainBegin'})
      else:
        stack.append({'kind': 'begin'})
      construct_stack.append('block')
    elif word == 'CASE':
      construct_stack.append('case')
    elif word in ('LANGUAGE', 'EXTERNAL'):
      external_unit = True
    elif word in ('IS', 'AS'):
      top = stack[-1] if stack else None
      if paren_depth == 0 and top and top['kind'] == 'subprogram' and not top['inBody']:
        top['sawIsAs'] = True
    elif word in ('PROCEDURE', 'FUNCTION'):
      if not block_start_word:
        top = stack[-1] if stack else None
        if not top or (top['kind'] == 'subprogram' and not top['inBody']):
          stack.append({'kind': 'subprogram', 'sawIsAs': False, 'inBody': False})
    elif word == 'END':
      next_word, next_index = _next_word_token(tokens, token_index - 1)
      if next_word in ('IF', 'LOOP'):
        token_index = next_index + 1
        continue
      if next_word == 'CASE':
        if construct_stack and construct_stack[-1] == 'case':
          construct_stack.pop()
        token_index = next_index + 1
        continue
      if construct_stack and construct_stack[-1] == 'case':
        construct_stack.pop()
        continue
      if next_index is not None:
        token_index = next_index + 1
      if construct_stack and construct_stack[-1] == 'block':
        construct_stack.pop()

      top = stack[-1] if stack else None
      if not top or top['kind'] in ('mainBegin', 'unit'):
        if top:
          stack.pop()
        block_ended = True
      else:
        stack.pop()

  if stmt_start is not None:
    content = hql[stmt_start:].rstrip()
    if content:
      add_statement(content, stmt_start + len(content))

  if not statements:
    return [((0, 0), (0, len(hql) - 1), hql)]

  return statements


_SEMICOLON_WHITESPACE = re.compile(r";\s*$")


def strip_trailing_semicolon(query):
  """As a convenience, we remove trailing semicolons from queries."""
  s = _SEMICOLON_WHITESPACE.split(query, 2)
  if len(s) > 1:
    assert len(s) == 2
    assert s[1] == ''
  return s[0]
