// Licensed to Cloudera, Inc. under one
// or more contributor license agreements.  See the NOTICE file
// distributed with this work for additional information
// regarding copyright ownership.  Cloudera, Inc. licenses this file
// to you under the Apache License, Version 2.0 (the
// "License"); you may not use this file except in compliance
// with the License.  You may obtain a copy of the License at
//
//     http://www.apache.org/licenses/LICENSE-2.0
//
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.

import type { ParsedLocation } from './types';

export interface ParsedPlSqlStatement {
  type: 'statement';
  statement: string;
  location: ParsedLocation;
  firstToken?: string;
  database?: string;
}

interface Frame {
  kind: 'mainBegin' | 'begin' | 'subprogram' | 'unit';
  sawIsAs?: boolean;
  inBody?: boolean;
}

type LeadingPhase = 'start' | 'create' | 'createType' | 'done';

type Construct = 'block' | 'case';

const MODIFIER_KEYWORDS = new Set([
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
  'COMPOUND'
]);

const HORIZONTAL_WHITESPACE = /^[^\S\r\n]*$/;

const isWhitespace = (ch: string): boolean => /\s/.test(ch);

const isIdentifierStart = (ch: string | undefined): boolean =>
  ch !== undefined && /[A-Za-z_]/.test(ch);

const isIdentifierPart = (ch: string | undefined): boolean =>
  ch !== undefined && /[A-Za-z0-9_$#]/.test(ch);

const parse = (text: string): ParsedPlSqlStatement[] => {
  const length = text.length;

  // Pre-compute line starts using the same line break rules as the jison lexer
  // (\r\n, \r and \n each count as a single line break).
  const lineStarts: number[] = [0];
  for (let idx = 0; idx < length; idx++) {
    const ch = text[idx];
    if (ch === '\r') {
      if (text[idx + 1] === '\n') {
        idx++;
      }
      lineStarts.push(idx + 1);
    } else if (ch === '\n') {
      lineStarts.push(idx + 1);
    }
  }

  const lineIndexAt = (index: number): number => {
    let low = 0;
    let high = lineStarts.length - 1;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (lineStarts[mid] <= index) {
        low = mid;
      } else {
        high = mid - 1;
      }
    }
    return low;
  };

  const makeLocation = (start: number, end: number): ParsedLocation => {
    const startLineIndex = lineIndexAt(start);
    const endLineIndex = lineIndexAt(end);
    return {
      first_line: startLineIndex + 1,
      first_column: start - lineStarts[startLineIndex],
      last_line: endLineIndex + 1,
      last_column: end - lineStarts[endLineIndex]
    };
  };

  const result: ParsedPlSqlStatement[] = [];

  let index = 0;
  let statementStart = 0;
  let firstToken: string | undefined;
  let database: string | undefined;
  let leadingPhase: LeadingPhase = 'start';
  let inBlock = false;
  let blockEnded = false;
  let constructStack: Construct[] = [];
  let parenDepth = 0;
  let externalUnit = false;
  let callTrigger = false;
  let statementHasToken = false;
  let stack: Frame[] = [];
  let useDatabasePending = false;
  let compoundPrefix = false;
  let triggerHeaderPending = false;

  const resetState = (newStatementStart: number): void => {
    statementStart = newStatementStart;
    firstToken = undefined;
    database = undefined;
    leadingPhase = 'start';
    inBlock = false;
    blockEnded = false;
    constructStack = [];
    parenDepth = 0;
    externalUnit = false;
    callTrigger = false;
    statementHasToken = false;
    stack = [];
    useDatabasePending = false;
    compoundPrefix = false;
    triggerHeaderPending = false;
  };

  const addStatement = (end: number, newStatementStart: number): void => {
    const parsed: ParsedPlSqlStatement = {
      type: 'statement',
      statement: text.slice(statementStart, end),
      location: makeLocation(statementStart, end)
    };
    if (firstToken !== undefined) {
      parsed.firstToken = firstToken;
    }
    if (database !== undefined) {
      parsed.database = database;
    }
    result.push(parsed);
    resetState(newStatementStart);
  };

  const consumeSingleQuoted = (from: number): number => {
    let pos = from + 1;
    while (pos < length) {
      if (text[pos] === "'") {
        if (text[pos + 1] === "'") {
          pos += 2;
          continue;
        }
        return pos + 1;
      }
      pos++;
    }
    return length;
  };

  const consumeDoubleQuoted = (from: number): number => {
    let pos = from + 1;
    while (pos < length) {
      if (text[pos] === '"') {
        if (text[pos + 1] === '"') {
          pos += 2;
          continue;
        }
        return pos + 1;
      }
      pos++;
    }
    return length;
  };

  const consumeBacktick = (from: number): number => {
    const close = text.indexOf('`', from + 1);
    return close === -1 ? length : close + 1;
  };

  const consumeQQuote = (from: number, quoteLetterIndex: number): number => {
    const delimiterIndex = quoteLetterIndex + 2;
    if (delimiterIndex >= length) {
      return length;
    }
    const open = text[delimiterIndex];
    let close = open;
    if (open === '[') {
      close = ']';
    } else if (open === '{') {
      close = '}';
    } else if (open === '(') {
      close = ')';
    } else if (open === '<') {
      close = '>';
    }
    let pos = delimiterIndex + 1;
    while (pos < length - 1) {
      if (text[pos] === close && text[pos + 1] === "'") {
        return pos + 2;
      }
      pos++;
    }
    return length;
  };

  // Returns the index of the q/Q in a q-quote literal, or undefined when the
  // position does not start a q-quote.
  const qQuoteLetterAt = (at: number): number | undefined => {
    if (at > 0 && isIdentifierPart(text[at - 1])) {
      return undefined;
    }
    const ch = text[at];
    if ((ch === 'q' || ch === 'Q') && text[at + 1] === "'") {
      return at;
    }
    if (
      (ch === 'n' || ch === 'N') &&
      (text[at + 1] === 'q' || text[at + 1] === 'Q') &&
      text[at + 2] === "'"
    ) {
      return at + 1;
    }
    return undefined;
  };

  const peekNextWord = (from: number): { word?: string; endIndex: number } => {
    let pos = from;
    while (pos < length) {
      const ch = text[pos];
      if (isWhitespace(ch)) {
        pos++;
        continue;
      }
      if (ch === '-' && text[pos + 1] === '-') {
        pos += 2;
        while (pos < length && text[pos] !== '\n' && text[pos] !== '\r') {
          pos++;
        }
        continue;
      }
      if (ch === '/' && text[pos + 1] === '*') {
        const close = text.indexOf('*/', pos + 2);
        if (close === -1) {
          return { endIndex: length };
        }
        pos = close + 2;
        continue;
      }
      if (isIdentifierStart(ch)) {
        let end = pos + 1;
        while (end < length && isIdentifierPart(text[end])) {
          end++;
        }
        return { word: text.slice(pos, end), endIndex: end };
      }
      return { endIndex: pos };
    }
    return { endIndex: length };
  };

  const handleEnd = (): void => {
    const next = peekNextWord(index);
    if (next.word) {
      const nextUpper = next.word.toUpperCase();
      if (nextUpper === 'IF' || nextUpper === 'LOOP') {
        index = next.endIndex;
        return;
      }
      if (nextUpper === 'CASE') {
        if (constructStack[constructStack.length - 1] === 'case') {
          constructStack.pop();
        }
        index = next.endIndex;
        return;
      }
    }

    if (constructStack[constructStack.length - 1] === 'case') {
      // Plain END closing a CASE expression.
      constructStack.pop();
      return;
    }

    if (next.word) {
      // Label following END, e.g. END my_block;
      index = next.endIndex;
    }

    if (constructStack[constructStack.length - 1] === 'block') {
      constructStack.pop();
    }

    const top = stack[stack.length - 1];
    if (!top) {
      blockEnded = true;
      return;
    }
    if (top.kind === 'mainBegin' || top.kind === 'unit') {
      stack.pop();
      blockEnded = true;
      return;
    }
    stack.pop();
  };

  while (index < length) {
    const ch = text[index];

    // Line comment
    if (ch === '-' && text[index + 1] === '-') {
      index += 2;
      while (index < length && text[index] !== '\n' && text[index] !== '\r') {
        index++;
      }
      continue;
    }

    // Block comment, including hints
    if (ch === '/' && text[index + 1] === '*') {
      const close = text.indexOf('*/', index + 2);
      index = close === -1 ? length : close + 2;
      continue;
    }

    // q-quote and nq-quote string literals
    const qQuoteLetter = qQuoteLetterAt(index);
    if (qQuoteLetter !== undefined) {
      statementHasToken = true;
      index = consumeQQuote(index, qQuoteLetter);
      continue;
    }

    // National character string literal N'...'
    if (
      (ch === 'N' || ch === 'n') &&
      text[index + 1] === "'" &&
      (index === 0 || !isIdentifierPart(text[index - 1]))
    ) {
      statementHasToken = true;
      index = consumeSingleQuoted(index + 1);
      continue;
    }

    if (ch === "'") {
      statementHasToken = true;
      index = consumeSingleQuoted(index);
      continue;
    }

    if (ch === '"') {
      statementHasToken = true;
      index = consumeDoubleQuoted(index);
      continue;
    }

    if (ch === '`') {
      statementHasToken = true;
      index = consumeBacktick(index);
      continue;
    }

    // Skip a leading PL/SQL label, e.g. <<outer>> BEGIN ... END;
    if (
      leadingPhase === 'start' &&
      firstToken === undefined &&
      ch === '<' &&
      text[index + 1] === '<'
    ) {
      const close = text.indexOf('>>', index + 2);
      if (close !== -1) {
        index = close + 2;
        continue;
      }
    }

    if (isIdentifierStart(ch)) {
      statementHasToken = true;
      let end = index + 1;
      while (end < length && isIdentifierPart(text[end])) {
        end++;
      }
      const word = text.slice(index, end);
      const upper = word.toUpperCase();
      index = end;

      if (firstToken === undefined) {
        firstToken = word;
        if (upper === 'USE') {
          useDatabasePending = true;
        }
      }

      if (useDatabasePending) {
        useDatabasePending = false;
        let pos = index;
        while (pos < length && isWhitespace(text[pos])) {
          pos++;
        }
        if (pos < length) {
          if (text[pos] === '`') {
            const close = text.indexOf('`', pos + 1);
            if (close !== -1) {
              database = text.slice(pos + 1, close);
              index = close + 1;
            }
          } else if (
            text[pos] !== ';' &&
            !(text[pos] === '/' && text[pos + 1] === '*') &&
            !(text[pos] === '-' && text[pos + 1] === '-')
          ) {
            let databaseEnd = pos;
            while (
              databaseEnd < length &&
              !isWhitespace(text[databaseEnd]) &&
              text[databaseEnd] !== ';'
            ) {
              databaseEnd++;
            }
            if (databaseEnd > pos) {
              database = text.slice(pos, databaseEnd);
              index = databaseEnd;
            }
          }
        }
      }

      // Detect whether this statement starts a PL/SQL block.
      let blockStartWord = false;
      if (leadingPhase === 'start') {
        if (upper === 'DECLARE' || upper === 'BEGIN') {
          inBlock = true;
          leadingPhase = 'done';
        } else if (upper === 'CREATE') {
          leadingPhase = 'create';
        } else {
          leadingPhase = 'done';
        }
      } else if (leadingPhase === 'create') {
        if (MODIFIER_KEYWORDS.has(upper)) {
          if (upper === 'COMPOUND') {
            compoundPrefix = true;
          }
          // Wait for the object type keyword.
        } else if (
          upper === 'PROCEDURE' ||
          upper === 'FUNCTION' ||
          upper === 'TRIGGER' ||
          upper === 'PACKAGE'
        ) {
          inBlock = true;
          leadingPhase = 'done';
          blockStartWord = true;
          if (upper === 'TRIGGER') {
            if (compoundPrefix) {
              stack.push({ kind: 'unit' });
            } else {
              triggerHeaderPending = true;
            }
          }
        } else if (upper === 'TYPE') {
          leadingPhase = 'createType';
        } else {
          leadingPhase = 'done';
        }
      } else if (leadingPhase === 'createType') {
        if (upper === 'BODY') {
          inBlock = true;
          leadingPhase = 'done';
          blockStartWord = true;
        } else {
          leadingPhase = 'done';
        }
      }

      if (inBlock) {
        if (upper === 'COMPOUND' && triggerHeaderPending) {
          const nextCompound = peekNextWord(index);
          if (nextCompound.word && nextCompound.word.toUpperCase() === 'TRIGGER') {
            triggerHeaderPending = false;
            stack.push({ kind: 'unit' });
            index = nextCompound.endIndex;
          }
          continue;
        } else if (upper === 'CALL' && triggerHeaderPending) {
          triggerHeaderPending = false;
          callTrigger = true;
        } else if (upper === 'BEGIN') {
          triggerHeaderPending = false;
          externalUnit = false;
          callTrigger = false;
          const top = stack[stack.length - 1];
          if (top && top.kind === 'subprogram' && !top.inBody) {
            top.inBody = true;
          } else if (!top) {
            stack.push({ kind: 'mainBegin' });
          } else {
            stack.push({ kind: 'begin' });
          }
          constructStack.push('block');
        } else if (upper === 'CASE') {
          constructStack.push('case');
        } else if (upper === 'LANGUAGE' || upper === 'EXTERNAL') {
          externalUnit = true;
        } else if (upper === 'IS' || upper === 'AS') {
          const top = stack[stack.length - 1];
          if (parenDepth === 0 && top && top.kind === 'subprogram' && !top.inBody) {
            top.sawIsAs = true;
          }
        } else if (upper === 'PROCEDURE' || upper === 'FUNCTION') {
          if (!blockStartWord) {
            const top = stack[stack.length - 1];
            if (!top || (top.kind === 'subprogram' && !top.inBody)) {
              stack.push({ kind: 'subprogram', sawIsAs: false, inBody: false });
            }
          }
        } else if (upper === 'END') {
          handleEnd();
        }
      }
      continue;
    }

    // A "/" on a line containing only whitespace terminates the statement.
    if (ch === '/') {
      const lineIndex = lineIndexAt(index);
      const lineStart = lineStarts[lineIndex];
      const nextLineStart = lineIndex + 1 < lineStarts.length ? lineStarts[lineIndex + 1] : length;
      let contentEnd = lineStart;
      while (contentEnd < length && text[contentEnd] !== '\r' && text[contentEnd] !== '\n') {
        contentEnd++;
      }
      if (
        HORIZONTAL_WHITESPACE.test(text.slice(lineStart, index)) &&
        HORIZONTAL_WHITESPACE.test(text.slice(index + 1, contentEnd))
      ) {
        let trimmedEnd = lineStart;
        while (trimmedEnd > statementStart && isWhitespace(text[trimmedEnd - 1])) {
          trimmedEnd--;
        }
        if (statementHasToken && trimmedEnd > statementStart) {
          addStatement(trimmedEnd, nextLineStart);
        } else {
          resetState(nextLineStart);
        }
        index = nextLineStart;
        continue;
      }
    }

    if (ch === '(') {
      statementHasToken = true;
      if (inBlock) {
        parenDepth++;
      }
      index++;
      continue;
    }

    if (ch === ')') {
      statementHasToken = true;
      if (inBlock) {
        parenDepth = Math.max(0, parenDepth - 1);
      }
      index++;
      continue;
    }

    if (ch === ';') {
      if (inBlock && !blockEnded) {
        const top = stack[stack.length - 1];
        if (top && top.kind === 'subprogram' && !top.inBody) {
          if (!top.sawIsAs || externalUnit) {
            // Forward declaration of a subprogram, e.g. PROCEDURE p(a NUMBER);
            // or an external/Java declaration, e.g. IS LANGUAGE JAVA NAME '...';
            stack.pop();
          }
          index++;
          continue;
        }
        if (!top && (externalUnit || callTrigger)) {
          blockEnded = true;
        } else {
          index++;
          continue;
        }
      }
      if (index > statementStart) {
        addStatement(index + 1, index + 1);
      } else {
        result.push({
          type: 'statement',
          statement: ';',
          location: makeLocation(index, index + 1)
        });
        resetState(index + 1);
      }
      index++;
      continue;
    }

    if (ch !== '/' && !isWhitespace(ch)) {
      statementHasToken = true;
    }
    index++;
  }

  if (length > statementStart && statementHasToken) {
    addStatement(length, length);
  } else if (result.length === 0) {
    result.push({
      type: 'statement',
      statement: text,
      location: makeLocation(0, length)
    });
  }

  return result;
};

const plsqlStatementsParser = { parse };

export default plsqlStatementsParser;
