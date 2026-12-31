#!/usr/bin/env python
# -*- coding: utf-8 -*-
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

from beeswax.design import hql_query
from notebook.sql_utils import (
  compute_statement_hash,
  get_current_statement,
  get_statements,
  split_statements,
  strip_trailing_semicolon,
)


def _statements(hql, dialect='oracle'):
  return [statement for _, _, statement in split_statements(hql, dialect)]


def test_split_statements():
  assert [''] == hql_query(";;;").statements
  assert ["select * where id == '10'"] == hql_query("select * where id == '10'").statements
  assert ["select * where id == '10'"] == hql_query("select * where id == '10';").statements
  assert ['select', "select * where id == '10;' limit 100"] == hql_query("select; select * where id == '10;' limit 100;").statements
  assert (
    ['select', "select * where id == \"10;\" limit 100"] ==
    hql_query("select; select * where id == \"10;\" limit 100;").statements)
  assert (
    ['select', "select * where id == '\"10;\"\"\"' limit 100"] ==
    hql_query("select; select * where id == '\"10;\"\"\"' limit 100;").statements)


def teststrip_trailing_semicolon():
  # Note that there are two queries (both an execute and an explain) scattered
  # in this file that use semicolons all the way through.

  # Single semicolon
  assert "foo" == strip_trailing_semicolon("foo;\n")
  assert "foo\n" == strip_trailing_semicolon("foo\n;\n\n\n")
  # Multiple semicolons: strip only last one
  assert "fo;o;" == strip_trailing_semicolon("fo;o;;     ")
  # No semicolons
  assert "foo" == strip_trailing_semicolon("foo")

def test_get_hplsql_statements():
  # Not spliting statements at semicolon
  assert (
    "CREATE FUNCTION hello()\n RETURNS STRING\nBEGIN\n RETURN 'Hello, world';\nEND" ==
    split_statements("CREATE FUNCTION hello()\n RETURNS STRING\nBEGIN\n RETURN 'Hello, world';\nEND", 'hplsql')[0][2])

  assert (
    "CREATE FUNCTION hello()\n RETURNS STRING\nBEGIN\n RETURN 'Hello, world';\nEND" !=
    split_statements("CREATE FUNCTION hello()\n RETURNS STRING\nBEGIN\n RETURN 'Hello, world';\nEND")[0][2])


def test_split_statements_oracle_sql():
  assert [
    ((0, 0), (0, 19), 'SELECT 1 FROM dual'),
    ((1, 0), (1, 19), 'SELECT 2 FROM dual'),
  ] == split_statements('SELECT 1 FROM dual;\nSELECT 2 FROM dual;', 'oracle')

  assert [
    ((0, 0), (0, 18), 'SELECT 1 FROM dual'),
  ] == split_statements('SELECT 1 FROM dual', 'oracle')

  assert [
    ((0, 0), (2, 12), 'SELECT *\nFROM t\nWHERE x = 1'),
  ] == split_statements('SELECT *\nFROM t\nWHERE x = 1;', 'oracle')

  assert [
    'SELECT 1 FROM dual',
    'SELECT 2 FROM dual',
  ] == _statements('SELECT 1 FROM dual; SELECT 2 FROM dual;')


def test_split_statements_oracle_semicolon_only():
  assert [((0, 0), (0, 0), ';')] == split_statements(';', 'oracle')
  assert [((0, 0), (0, 0), '/')] == split_statements('/', 'oracle')
  assert [((0, 0), (0, 2), ' ; ')] == split_statements(' ; ', 'oracle')

  should_close, resp = get_current_statement({
    'statement': ';',
    'dialect': 'oracle',
    'result': {'handle': {}},
  })
  assert should_close is False
  assert resp['statement'] == ';'
  assert resp['statements_count'] == 1


def test_split_statements_oracle_plsql_anonymous_block():
  assert [
    ((0, 0), (0, 16), 'BEGIN NULL; END;'),
  ] == split_statements('BEGIN NULL; END;', 'oracle')

  block = (
    'DECLARE\n'
    '  v_count NUMBER := 0;\n'
    "  v_name VARCHAR2(20) := 'a;b';\n"
    'BEGIN\n'
    '  IF v_count = 0 THEN\n'
    '    v_count := 1;\n'
    '  ELSIF v_count > 0 THEN\n'
    '    v_count := 2;\n'
    '  END IF;\n'
    '  FOR i IN 1..3 LOOP\n'
    '    BEGIN\n'
    '      v_count := v_count + i;\n'
    '    EXCEPTION\n'
    '      WHEN OTHERS THEN\n'
    '        NULL;\n'
    '    END;\n'
    '  END LOOP;\n'
    '  <<inner_block>>\n'
    '  BEGIN\n'
    '    NULL;\n'
    '  END inner_block;\n'
    'END;\n'
  )
  assert [block.rstrip()] == _statements(block)

  case_block = (
    'BEGIN\n'
    '  CASE v_mode\n'
    '    WHEN 1 THEN\n'
    '      v_result := CASE WHEN v_flag = 1 THEN 10 ELSE 20 END;\n'
    '    ELSE\n'
    '      v_result := 0;\n'
    '  END CASE;\n'
    'END;\n'
  )
  assert [case_block.rstrip()] == _statements(case_block)

  nested_begin = (
    'BEGIN\n'
    '  BEGIN\n'
    '    NULL;\n'
    '  END;\n'
    'END;\n'
  )
  assert [nested_begin.rstrip()] == _statements(nested_begin)

  labelled_block = (
    'BEGIN\n'
    '  NULL;\n'
    'END my_block;\n'
  )
  assert [labelled_block.rstrip()] == _statements(labelled_block)
  assert [labelled_block.rstrip(), 'SELECT 1 FROM dual'] == _statements(labelled_block + '/\nSELECT 1 FROM dual;')


def test_split_statements_oracle_stored_programs():
  procedure = (
    'CREATE OR REPLACE PROCEDURE p_add(a IN NUMBER, b IN NUMBER, c OUT NUMBER) IS\n'
    'BEGIN\n'
    '  c := a + b;\n'
    'END p_add;'
  )
  assert [
    procedure,
    'SELECT 1 FROM dual',
  ] == _statements(procedure + '\n/\nSELECT 1 FROM dual;')

  function = (
    'CREATE OR REPLACE FUNCTION f_double(n IN NUMBER) RETURN NUMBER IS\n'
    'BEGIN\n'
    '  RETURN n * 2;\n'
    'END;'
  )
  assert [
    function,
    'SELECT f_double(2) FROM dual',
  ] == _statements(function + '\nSELECT f_double(2) FROM dual;')

  trigger = (
    'CREATE OR REPLACE TRIGGER trg_emp_bi\n'
    'BEFORE INSERT ON emp\n'
    'FOR EACH ROW\n'
    'BEGIN\n'
    '  :NEW.id := 1;\n'
    'END;'
  )
  assert [trigger] == _statements(trigger + '\n/')

  package_spec = (
    'CREATE OR REPLACE PACKAGE pkg_emp AS\n'
    '  PROCEDURE p;\n'
    '  FUNCTION f RETURN NUMBER;\n'
    'END pkg_emp;'
  )
  package_body = (
    'CREATE OR REPLACE PACKAGE BODY pkg_emp AS\n'
    '  PROCEDURE p IS\n'
    '  BEGIN\n'
    '    NULL;\n'
    '  END p;\n'
    '  FUNCTION f RETURN NUMBER IS\n'
    '  BEGIN\n'
    '    RETURN 1;\n'
    '  END f;\n'
    'END pkg_emp;'
  )
  assert [
    package_spec,
    package_body,
    'SELECT 1 FROM dual',
  ] == _statements(package_spec + '\n/\n' + package_body + '\n/\nSELECT 1 FROM dual;')


def test_split_statements_oracle_slash_delimiter():
  assert [
    ((0, 0), (0, 20), 'SELECT a / b FROM t'),
  ] == split_statements('SELECT a / b FROM t;', 'oracle')

  assert [
    'SELECT a/b FROM dual',
    'SELECT c / d FROM t',
  ] == _statements('SELECT a/b FROM dual;\nSELECT c / d FROM t;')

  assert [
    'SELECT a\n/ b\nFROM t',
  ] == _statements('SELECT a\n/ b\nFROM t;')

  assert [
    ((0, 0), (0, 19), 'SELECT 1 FROM dual'),
    ((2, 0), (2, 19), 'SELECT 2 FROM dual'),
  ] == split_statements('SELECT 1 FROM dual;\n  /  \nSELECT 2 FROM dual;', 'oracle')

  assert [
    'SELECT 1 FROM dual',
    'SELECT 2 FROM dual',
  ] == _statements('SELECT 1 FROM dual;\r\n/\r\nSELECT 2 FROM dual;')

  assert [
    ((0, 0), (0, 18), 'SELECT 1 FROM dual'),
    ((2, 0), (2, 19), 'SELECT 2 FROM dual'),
  ] == split_statements('SELECT 1 FROM dual\n/\nSELECT 2 FROM dual;', 'oracle')

  assert [
    ((0, 0), (2, 3), 'BEGIN\n  NULL;\nEND'),
    ((4, 0), (4, 19), 'SELECT 1 FROM dual'),
  ] == split_statements('BEGIN\n  NULL;\nEND\n/\nSELECT 1 FROM dual;', 'oracle')


def test_split_statements_oracle_lexical_protection():
  assert ["SELECT 'it''s; fine' FROM dual"] == _statements("SELECT 'it''s; fine' FROM dual;")

  for literal in ("q'[a;b]'", "q'<a;b>'", "q'{a;b}'", "q'(a;b)'", "q'!a;b!'", "q'[it's; ok]'"):
    assert ['SELECT %s FROM dual' % literal] == _statements('SELECT %s FROM dual;' % literal)

  assert ["SELECT N'hello; world' FROM dual"] == _statements("SELECT N'hello; world' FROM dual;")

  block = (
    'BEGIN\n'
    "  DBMS_OUTPUT.PUT_LINE('END;');\n"
    "  DBMS_OUTPUT.PUT_LINE(q'[; END; /]');\n"
    "  DBMS_OUTPUT.PUT_LINE(N'still; inside');\n"
    '  NULL;\n'
    'END;'
  )
  assert [block] == _statements(block)

  assert [
    'SELECT 1 -- ; / comment\nFROM dual',
  ] == _statements('SELECT 1 -- ; / comment\nFROM dual;')

  assert [
    'SELECT /* ; / */ 1 FROM dual',
  ] == _statements('SELECT /* ; / */ 1 FROM dual;')

  assert [
    'SELECT 1 FROM dual',
    '/*\n/\n; END;\n*/ SELECT 2 FROM dual',
  ] == _statements('SELECT 1 FROM dual; /*\n/\n; END;\n*/ SELECT 2 FROM dual;')

  assert [
    'SELECT "a;b" FROM "t/1"',
  ] == _statements('SELECT "a;b" FROM "t/1";')

  assert [
    'SELECT "a"";b" FROM dual',
  ] == _statements('SELECT "a"";b" FROM dual;')


def test_get_statements_oracle():
  assert [{
    'start': {'row': 0, 'column': 0},
    'end': {'row': 0, 'column': 19},
    'statement': 'SELECT 1 FROM dual',
  }] == get_statements('SELECT 1 FROM dual;', 'oracle')

  assert [{
    'start': {'row': 0, 'column': 0},
    'end': {'row': 0, 'column': 16},
    'statement': 'BEGIN NULL; END;',
  }] == get_statements('BEGIN NULL; END;', 'oracle')

  hql = 'BEGIN NULL; END;\n/\nSELECT 1 FROM dual;'
  assert [
    {
      'start': {'row': 0, 'column': 0},
      'end': {'row': 0, 'column': 16},
      'statement': 'BEGIN NULL; END;',
    },
    {
      'start': {'row': 2, 'column': 0},
      'end': {'row': 2, 'column': 19},
      'statement': 'SELECT 1 FROM dual',
    },
  ] == get_statements(hql, 'oracle')

  hql = (
    'CREATE OR REPLACE PROCEDURE p IS\n'
    'BEGIN\n'
    '  NULL;\n'
    'END;\n'
    '/\n'
    'SELECT 1 FROM dual;'
  )
  assert [
    'CREATE OR REPLACE PROCEDURE p IS\nBEGIN\n  NULL;\nEND;',
    'SELECT 1 FROM dual',
  ] == [statement['statement'] for statement in get_statements(hql, 'oracle')]

  assert 'SELECT 1 FROM dual' == get_statements('SELECT 1 FROM dual;')[0]['statement']


def test_get_current_statement_oracle():
  hql = 'BEGIN NULL; END;\n/\nSELECT 1 FROM dual;'
  snippet = {
    'statement': hql,
    'dialect': 'oracle',
    'result': {'handle': {}},
  }

  should_close, resp = get_current_statement(snippet)
  assert should_close is False
  assert resp['statement_id'] == 0
  assert resp['statements_count'] == 2
  assert resp['has_more_statements'] is True
  assert resp['statement'] == 'BEGIN NULL; END;'
  assert resp['previous_statement_hash'] == compute_statement_hash('BEGIN NULL; END;')

  snippet['result']['handle'] = {
    'statement_id': 0,
    'statements_count': 2,
    'has_more_statements': True,
    'previous_statement_hash': compute_statement_hash('BEGIN NULL; END;'),
  }
  should_close, resp = get_current_statement(snippet)
  assert should_close is True
  assert resp['statement_id'] == 1
  assert resp['statements_count'] == 2
  assert resp['has_more_statements'] is False
  assert resp['statement'] == 'SELECT 1 FROM dual'
  assert resp['previous_statement_hash'] == compute_statement_hash('SELECT 1 FROM dual')

  snippet['result']['handle'] = {
    'statement_id': 0,
    'statements_count': 2,
    'has_more_statements': True,
    'previous_statement_hash': compute_statement_hash('SELECT 1 FROM dual'),
  }
  should_close, resp = get_current_statement(snippet)
  assert should_close is True
  assert resp['statement_id'] == 0
  assert resp['has_more_statements'] is True
  assert resp['statement'] == 'BEGIN NULL; END;'


def test_split_statements_oracle_plsql_and_slash_edge_cases():
  assert [
    'BEGIN\n'
    '  CASE x\n'
    '    WHEN 1 THEN\n'
    '      BEGIN NULL; END;\n'
    '  END CASE;\n'
    'END;',
    'SELECT 1 FROM dual',
  ] == _statements(
    'BEGIN\n'
    '  CASE x\n'
    '    WHEN 1 THEN\n'
    '      BEGIN NULL; END;\n'
    '  END CASE;\n'
    'END;\n'
    'SELECT 1 FROM dual;'
  )

  assert [
    'CREATE OR REPLACE TRIGGER trg BEFORE INSERT ON t FOR EACH ROW CALL my_proc();',
    'SELECT 1 FROM dual',
  ] == _statements(
    'CREATE OR REPLACE TRIGGER trg BEFORE INSERT ON t FOR EACH ROW CALL my_proc();\n'
    'SELECT 1 FROM dual;'
  )

  assert [
    "CREATE OR REPLACE PROCEDURE p AS LANGUAGE JAVA NAME 'C.m(int)';",
    'SELECT 1 FROM dual',
  ] == _statements(
    "CREATE OR REPLACE PROCEDURE p AS LANGUAGE JAVA NAME 'C.m(int)';\n"
    'SELECT 1 FROM dual;'
  )

  assert [
    'CREATE OR REPLACE PACKAGE pkg AS\n'
    '  PROCEDURE p(a NUMBER DEFAULT CAST(1 AS NUMBER));\n'
    'END pkg;',
    'SELECT 1 FROM dual',
  ] == _statements(
    'CREATE OR REPLACE PACKAGE pkg AS\n'
    '  PROCEDURE p(a NUMBER DEFAULT CAST(1 AS NUMBER));\n'
    'END pkg;\n'
    'SELECT 1 FROM dual;'
  )

  assert [
    'CREATE OR REPLACE TRIGGER compound FOR INSERT ON t COMPOUND TRIGGER\n'
    '  BEFORE STATEMENT IS\n'
    '  BEGIN NULL; END BEFORE STATEMENT;\n'
    'END compound;',
    'SELECT 1 FROM dual',
  ] == _statements(
    'CREATE OR REPLACE TRIGGER compound FOR INSERT ON t COMPOUND TRIGGER\n'
    '  BEFORE STATEMENT IS\n'
    '  BEGIN NULL; END BEFORE STATEMENT;\n'
    'END compound;\n'
    '/\n'
    'SELECT 1 FROM dual;'
  )

  assert ['BEGIN NULL; END;'] == _statements('BEGIN NULL; END; /')

  assert [
    'CREATE OR REPLACE PROCEDURE p IS BEGIN NULL; END;',
    'SELECT 1 FROM dual',
  ] == _statements(
    'CREATE OR REPLACE PROCEDURE p IS BEGIN NULL; END;\n'
    '-- End of p\n'
    '/\n'
    'SELECT 1 FROM dual;'
  )

  assert [{
    'start': {'row': 0, 'column': 0},
    'end': {'row': 0, 'column': 19},
    'statement': 'SELECT 1 FROM dual',
  }] == get_statements('SELECT 1 FROM dual; -- trailing comment', 'oracle')
