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

import oracleAutocompleteParser from '../oracleAutocompleteParser';

describe('oracleAutocompleteParser.js Oracle PL/SQL', () => {
  beforeAll(() => {
    oracleAutocompleteParser.yy.parseError = function (msg) {
      throw Error(msg);
    };
  });

  const parse = (beforeCursor, afterCursor = '') =>
    oracleAutocompleteParser.parseSql(beforeCursor, afterCursor);

  const keywords = result => (result.suggestKeywords || []).map(keyword => keyword.value);

  const locationsOfType = (result, type) =>
    (result.locations || []).filter(location => location.type === type);

  // Recoverable errors are expected when the error recovery productions in the grammar
  // kick in for a cursor at the end of a complete statement.
  const nonRecoverableErrors = result =>
    (result.errors || []).filter(error => !error.recoverable);

  describe('Completions', () => {
    it('should suggest PL/SQL statements after BEGIN', () => {
      const result = parse('BEGIN ');

      expect(keywords(result)).toEqual(
        expect.arrayContaining([
          'BEGIN',
          'CASE',
          'CLOSE',
          'COMMIT',
          'CONTINUE',
          'DECLARE',
          'DELETE',
          'EXECUTE',
          'EXIT',
          'FETCH',
          'FORALL',
          'GOTO',
          'IF',
          'INSERT',
          'LOOP',
          'NULL',
          'OPEN',
          'PIPE',
          'RAISE',
          'RETURN',
          'ROLLBACK',
          'SELECT',
          'UPDATE',
          'WHILE'
        ])
      );
    });

    it('should suggest PL/SQL statements after DECLARE and inside the body', () => {
      const afterDeclare = parse('DECLARE ');
      expect(keywords(afterDeclare)).toEqual(
        expect.arrayContaining([
          'CONSTANT',
          'CURSOR',
          'EXCEPTION',
          'FUNCTION',
          'PRAGMA',
          'PROCEDURE',
          'SUBTYPE',
          'TYPE'
        ])
      );

      const inBody = parse('DECLARE\n  v_count NUMBER;\nBEGIN\n  ');
      expect(keywords(inBody)).toEqual(
        expect.arrayContaining(['IF', 'LOOP', 'NULL', 'SELECT', 'UPDATE', 'INSERT'])
      );
    });

    it('should suggest expressions after an assignment', () => {
      const result = parse('DECLARE\n  v_count NUMBER;\nBEGIN\n  v_count := ');

      expect(keywords(result)).toEqual(
        expect.arrayContaining(['CASE', 'FALSE', 'NULL', 'TRUE', 'EXISTS', 'NOT'])
      );
      expect(result.suggestFunctions).toBeDefined();
    });

    it('should suggest statements inside an IF block', () => {
      const result = parse('BEGIN\n  IF v = 1 THEN\n    ');

      expect(keywords(result)).toEqual(
        expect.arrayContaining(['IF', 'LOOP', 'NULL', 'SELECT', 'UPDATE', 'DELETE'])
      );
    });

    it('should suggest statements inside a stored procedure body', () => {
      const result = parse('CREATE OR REPLACE PROCEDURE p IS\nBEGIN\n  ');

      expect(keywords(result)).toEqual(
        expect.arrayContaining(['COMMIT', 'IF', 'LOOP', 'NULL', 'RETURN', 'SELECT', 'UPDATE'])
      );
    });

    it('should suggest tables in an embedded SELECT FROM clause', () => {
      const result = parse('BEGIN\n  SELECT * FROM ');

      expect(result.suggestTables).toBeDefined();
      expect(result.suggestDatabases).toBeDefined();
      expect(result.suggestDatabases.appendDot).toBe(true);
    });

    it('should suggest columns and functions in an embedded SELECT WHERE clause', () => {
      const result = parse('BEGIN\n  SELECT * FROM emp WHERE ');

      expect(result.suggestColumns).toBeDefined();
      expect(result.suggestColumns.source).toBe('where');
      expect(result.suggestColumns.tables).toEqual([{ identifierChain: [{ name: 'emp' }] }]);
      expect(result.suggestFunctions).toBeDefined();
    });

    it('should suggest columns in an embedded UPDATE SET clause', () => {
      const result = parse('BEGIN\n  UPDATE emp SET ');

      expect(result.suggestColumns).toBeDefined();
      expect(result.suggestColumns.tables).toEqual([{ identifierChain: [{ name: 'emp' }] }]);
    });

    it('should suggest columns after a qualified identifier in an embedded SELECT', () => {
      const result = parse('BEGIN\n  SELECT e.', ' FROM emp e');

      expect(result.suggestColumns).toBeDefined();
      expect(result.suggestColumns.source).toBe('select');
      expect(result.suggestColumns.tables).toEqual([{ identifierChain: [{ name: 'emp' }] }]);
    });

    it('should suggest keywords in the declaration section of a procedure', () => {
      const result = parse('CREATE OR REPLACE PROCEDURE p IS\n  ');

      expect(keywords(result)).toEqual(
        expect.arrayContaining(['CURSOR', 'EXCEPTION', 'FUNCTION', 'PROCEDURE', 'TYPE'])
      );
    });
  });

  describe('Locations', () => {
    it('should report statement, table and column locations inside an anonymous block', () => {
      const result = parse('BEGIN\n  SELECT id FROM emp;\nEND;');

      expect(nonRecoverableErrors(result)).toEqual([]);

      const statements = locationsOfType(result, 'statement');
      expect(statements.length).toBeGreaterThan(0);
      expect(statements[0].location).toEqual({
        first_line: 1,
        first_column: 1,
        last_line: 3,
        last_column: 4
      });

      const tables = locationsOfType(result, 'table');
      expect(tables).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            identifierChain: [{ name: 'emp' }],
            location: { first_line: 2, first_column: 18, last_line: 2, last_column: 21 }
          })
        ])
      );

      const columns = locationsOfType(result, 'column');
      expect(columns).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            identifierChain: [{ name: 'id' }],
            location: { first_line: 2, first_column: 10, last_line: 2, last_column: 12 }
          })
        ])
      );
    });

    it('should report the CREATE PROCEDURE statement type and embedded SQL locations', () => {
      const result = parse(
        'CREATE OR REPLACE PROCEDURE p(a IN NUMBER) IS\nBEGIN\n  SELECT * FROM emp WHERE id = 1;\nEND;'
      );

      expect(nonRecoverableErrors(result)).toEqual([]);

      const statementTypes = locationsOfType(result, 'statementType');
      expect(statementTypes).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ identifier: 'CREATE PROCEDURE' }),
          expect.objectContaining({ identifier: 'SELECT' })
        ])
      );

      const tables = locationsOfType(result, 'table');
      expect(tables).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ identifierChain: [{ name: 'emp' }] })
        ])
      );

      const columns = locationsOfType(result, 'column');
      expect(columns).toEqual(
        expect.arrayContaining([expect.objectContaining({ identifierChain: [{ name: 'id' }] })])
      );
    });

    it('should report locations for embedded INSERT, UPDATE and DELETE statements', () => {
      const insertResult = parse('BEGIN\n  INSERT INTO emp (ename) VALUES (\'x\');\nEND;');
      expect(nonRecoverableErrors(insertResult)).toEqual([]);
      expect(locationsOfType(insertResult, 'table')).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ identifierChain: [{ name: 'emp' }] })
        ])
      );

      const updateResult = parse('BEGIN\n  UPDATE emp SET sal = 1 WHERE id = 2;\nEND;');
      expect(nonRecoverableErrors(updateResult)).toEqual([]);
      expect(locationsOfType(updateResult, 'table')).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ identifierChain: [{ name: 'emp' }] })
        ])
      );

      const deleteResult = parse('BEGIN\n  DELETE FROM emp WHERE id = 2;\nEND;');
      expect(nonRecoverableErrors(deleteResult)).toEqual([]);
      expect(locationsOfType(deleteResult, 'table')).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ identifierChain: [{ name: 'emp' }] })
        ])
      );
    });
  });

  describe('Parse errors', () => {
    const plSqlStatements = [
      'BEGIN NULL; END;',
      'DECLARE\n  v_count NUMBER := 0;\nBEGIN\n  v_count := 1;\nEND;',
      'BEGIN\n  IF v = 1 THEN\n    NULL;\n  ELSIF v = 2 THEN\n    NULL;\n  ELSE\n    NULL;\n  END IF;\nEND;',
      'BEGIN\n  CASE v_mode\n    WHEN 1 THEN NULL;\n    ELSE NULL;\n  END CASE;\nEND;',
      'BEGIN\n  LOOP\n    EXIT WHEN v > 10;\n  END LOOP;\n  WHILE v < 10 LOOP\n    v := v + 1;\n  END LOOP;\n  FOR i IN REVERSE 1..10 LOOP\n    NULL;\n  END LOOP;\nEND;',
      'DECLARE\n  CURSOR c_emp IS SELECT * FROM emp;\n  v_row emp%ROWTYPE;\n  e_custom EXCEPTION;\nBEGIN\n  OPEN c_emp;\n  FETCH c_emp INTO v_row;\n  CLOSE c_emp;\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    NULL;\n  WHEN OTHERS THEN\n    RAISE;\nEND;',
      'BEGIN\n  FORALL i IN 1..10\n    INSERT INTO t (a) VALUES (i);\n  EXECUTE IMMEDIATE \'TRUNCATE TABLE t\';\nEND;',
      'DECLARE\n  TYPE t_rec IS RECORD (a NUMBER, b VARCHAR2(10));\n  TYPE t_tab IS TABLE OF NUMBER INDEX BY PLS_INTEGER;\n  SUBTYPE t_small IS PLS_INTEGER RANGE 1..10;\n  PRAGMA AUTONOMOUS_TRANSACTION;\nBEGIN\n  NULL;\nEND;',
      'BEGIN\n  <<inner_block>>\n  BEGIN\n    NULL;\n  END inner_block;\n  GOTO done;\n  <<done>>\n  NULL;\nEND;',
      'CREATE OR REPLACE PROCEDURE p_add(a IN NUMBER, b IN NUMBER, c OUT NUMBER) IS\nBEGIN\n  c := a + b;\nEND p_add;',
      'CREATE OR REPLACE FUNCTION f_double(n IN NUMBER) RETURN NUMBER DETERMINISTIC IS\nBEGIN\n  RETURN n * 2;\nEND;',
      'CREATE OR REPLACE TRIGGER trg_emp BEFORE INSERT ON emp FOR EACH ROW\nBEGIN\n  :NEW.id := 1;\nEND;',
      'CREATE OR REPLACE PACKAGE pkg_emp AS\n  PROCEDURE p;\n  FUNCTION f RETURN NUMBER;\nEND pkg_emp;',
      'CREATE OR REPLACE PACKAGE BODY pkg_emp AS\n  PROCEDURE p IS\n  BEGIN\n    NULL;\n  END p;\nEND pkg_emp;',
      'CREATE OR REPLACE TYPE BODY typ_emp AS\n  MEMBER PROCEDURE p IS\n  BEGIN\n    NULL;\n  END;\nEND;'
    ];

    plSqlStatements.forEach(sql => {
      it(`should not report errors for "${sql.split('\n')[0]}"`, () => {
        const result = parse(sql);
        expect(nonRecoverableErrors(result)).toEqual([]);
      });
    });
  });
});
