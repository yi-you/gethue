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

import oracleSyntaxParser from '../oracleSyntaxParser';

describe('oracleSyntaxParser.js', () => {
  const expectedToStrings = function (expected) {
    return expected.map(ex => ex.text);
  };

  it('should not find errors for ""', () => {
    const result = oracleSyntaxParser.parseSyntax('', '');
    expect(result).toBeFalsy();
  });

  it('should report incomplete statement for "SEL"', () => {
    const result = oracleSyntaxParser.parseSyntax('SEL', '');
    expect(result.incompleteStatement).toBeTruthy();
  });

  it('should report incomplete statement for "SELECT"', () => {
    const result = oracleSyntaxParser.parseSyntax('SELECT', '');
    expect(result.incompleteStatement).toBeTruthy();
  });

  it('should report incomplete statement for "SELECT "', () => {
    const result = oracleSyntaxParser.parseSyntax('SELECT ', '');
    expect(result.incompleteStatement).toBeTruthy();
  });

  it('should not report incomplete statement for "SELECT * FROM dual"', () => {
    const result = oracleSyntaxParser.parseSyntax('SELECT * FROM dual', '');
    expect(result).toBeFalsy();
  });

  it('should report incomplete statement for "SELECT * FROM tbl GROUP"', () => {
    const result = oracleSyntaxParser.parseSyntax('SELECT * FROM tbl GROUP', '');
    expect(result.incompleteStatement).toBeTruthy();
  });

  it('should report incomplete statement for "SELECT * FROM t FETCH FIRST 10 ROWS"', () => {
    const result = oracleSyntaxParser.parseSyntax('SELECT * FROM t FETCH FIRST 10 ROWS', '');
    expect(result.incompleteStatement).toBeTruthy();
  });

  it('should not find errors for "SELECT *"', () => {
    const result = oracleSyntaxParser.parseSyntax('SELECT *', '');
    expect(result).toBeFalsy();
  });

  it('should find errors for "SLELECT "', () => {
    const result = oracleSyntaxParser.parseSyntax('SLELECT ', '');

    expect(result).toBeTruthy();
    expect(result.text).toEqual('SLELECT');
    expect(result.expected.length).toBeGreaterThan(0);
    expect(result.loc.first_column).toEqual(0);
    expect(result.loc.last_column).toEqual(7);
  });

  it('should find errors for "alter tabel "', () => {
    const result = oracleSyntaxParser.parseSyntax('alter tabel ', '');

    expect(result).toBeTruthy();
    expect(result.text).toEqual('tabel');
    expect(result.expected.length).toBeGreaterThan(0);
    expect(result.loc.first_column).toEqual(6);
    expect(result.loc.last_column).toEqual(11);
  });

  it('should find errors for "select *  form "', () => {
    const result = oracleSyntaxParser.parseSyntax('select *  form ', '');

    expect(result).toBeTruthy();
    expect(result.loc.first_column).toEqual(10);
    expect(result.loc.last_column).toEqual(14);
    expect(expectedToStrings(result.expected)).toContain('from');
  });

  it('should find errors for "select * from customers c cultster by awasd asd afd;"', () => {
    const result = oracleSyntaxParser.parseSyntax(
      'select * from customers c cultster by awasd asd afd;',
      ''
    );

    expect(result).toBeTruthy();
  });

  it('should find errors for "select asdf wer qwer qewr   qwer"', () => {
    const result = oracleSyntaxParser.parseSyntax('select asdf wer qwer qewr   qwer', '');
    expect(result).toBeTruthy();
  });

  it('should suggest expected words for "SLELECT "', () => {
    const result = oracleSyntaxParser.parseSyntax('SLELECT ', '');

    expect(result).toBeTruthy();
    expect(expectedToStrings(result.expected)).toEqual([
      'SELECT',
      'DELETE',
      'ALTER',
      'COMMENT',
      'INSERT',
      'BEGIN',
      'CREATE',
      'DECLARE',
      'EXPLAIN',
      'GRANT',
      'MERGE',
      'REVOKE',
      'DROP',
      'TRUNCATE',
      'UPDATE',
      'WITH'
    ]);
  });

  it('should suggest expected words for "slelect "', () => {
    const result = oracleSyntaxParser.parseSyntax('slelect ', '');

    expect(result).toBeTruthy();
    expect(expectedToStrings(result.expected)).toEqual([
      'select',
      'delete',
      'alter',
      'comment',
      'insert',
      'begin',
      'create',
      'declare',
      'explain',
      'grant',
      'merge',
      'revoke',
      'drop',
      'truncate',
      'update',
      'with'
    ]);
  });

  const expectEqualIds = function (beforeA, afterA, beforeB, afterB) {
    const resultA = oracleSyntaxParser.parseSyntax(beforeA, afterA);
    const resultB = oracleSyntaxParser.parseSyntax(beforeB, afterB);

    expect(resultA).toBeTruthy();
    expect(resultB).toBeTruthy();
    expect(resultA.ruleId).toEqual(resultB.ruleId);
  };

  const expectNonEqualIds = function (beforeA, afterA, beforeB, afterB) {
    const resultA = oracleSyntaxParser.parseSyntax(beforeA, afterA);
    const resultB = oracleSyntaxParser.parseSyntax(beforeB, afterB);

    expect(resultA).toBeTruthy();
    expect(resultB).toBeTruthy();
    expect(resultA.ruleId).not.toEqual(resultB.ruleId);
  };

  it('should have unique rule IDs when the same rule is failing in different locations', () => {
    expectEqualIds('SLELECT ', '', 'dlrop ', '');
    expectEqualIds('SELECT * FORM ', '', 'SELECT * bla ', '');
    expectEqualIds('DROP TABLE b.bla ERRROROR ', '', 'DROP TABLE c.cla OTHERERRRRORRR ', '');
    expectEqualIds(
      'SELECT * FROM a WHERE id = 1, a b SELECT ',
      '',
      'SELECT id, foo FROM a WHERE a b SELECT',
      ''
    );

    expectNonEqualIds('slelect ', '', 'select * form ', '');
  });

  describe('Oracle SQL statements', () => {
    const validStatements = [
      'SELECT * FROM dual;',
      "SELECT 'a' || 'b' FROM dual;",
      'SELECT q\'[a\'\'b]\' FROM dual;',
      'SELECT * FROM t WHERE a = b(+);',
      'SELECT * FROM t START WITH id = 1 CONNECT BY PRIOR id = parent_id ORDER SIBLINGS BY id;',
      'SELECT LEVEL, ROWNUM FROM dual CONNECT BY LEVEL <= 10;',
      'SELECT * FROM t FETCH FIRST 10 ROWS ONLY;',
      'SELECT * FROM t OFFSET 5 ROWS FETCH NEXT 10 ROWS ONLY;',
      'SELECT * FROM t FOR UPDATE OF t.id NOWAIT;',
      'SELECT * FROM t FOR UPDATE WAIT 5;',
      'SELECT * FROM t FOR UPDATE SKIP LOCKED;',
      'SELECT SUM(x) OVER (PARTITION BY y ORDER BY z ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) FROM t;',
      'SELECT SUM(x) KEEP (DENSE_RANK FIRST ORDER BY y) FROM t;',
      "SELECT LISTAGG(name, ',') WITHIN GROUP (ORDER BY name) FROM t;",
      'SELECT * FROM t WHERE x = ANY (SELECT y FROM s);',
      "SELECT * FROM sales PIVOT (SUM(amount) FOR month IN ('JAN', 'FEB'));",
      'WITH t (n) AS (SELECT 1 FROM dual UNION ALL SELECT n + 1 FROM t WHERE n < 10) SELECT * FROM t;',
      'SELECT * FROM a UNION ALL SELECT * FROM b MINUS SELECT * FROM c INTERSECT SELECT * FROM d;',
      'INSERT INTO t (a, b) VALUES (1, 2);',
      'INSERT INTO t SELECT * FROM s;',
      'INSERT ALL INTO t1 (a) VALUES (1) INTO t2 (a) VALUES (2) SELECT * FROM dual;',
      'INSERT INTO t (a) VALUES (1) RETURNING a INTO :a;',
      'UPDATE t SET a = (SELECT b FROM s) WHERE id = 1 RETURNING a INTO :a;',
      'DELETE FROM t WHERE id IN (SELECT id FROM s) RETURNING id INTO :id;',
      'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a WHEN NOT MATCHED THEN INSERT (id, a) VALUES (s.id, s.a);',
      'CREATE TABLE t (id NUMBER(10) PRIMARY KEY, name VARCHAR2(100) NOT NULL, created DATE DEFAULT SYSDATE);',
      'CREATE TABLE t (id NUMBER GENERATED ALWAYS AS IDENTITY);',
      'CREATE GLOBAL TEMPORARY TABLE t (id NUMBER) ON COMMIT PRESERVE ROWS;',
      "CREATE TABLE t (id NUMBER, dt DATE) PARTITION BY RANGE (dt) (PARTITION p1 VALUES LESS THAN (DATE '2020-01-01'), PARTITION p2 VALUES LESS THAN (MAXVALUE));",
      'CREATE TABLE t AS SELECT * FROM s;',
      'ALTER TABLE t ADD (c1 NUMBER, c2 VARCHAR2(10));',
      'ALTER TABLE t DROP COLUMN c1;',
      'ALTER TABLE t RENAME COLUMN a TO b;',
      'DROP TABLE t CASCADE CONSTRAINTS PURGE;',
      'TRUNCATE TABLE t DROP STORAGE;',
      'CREATE OR REPLACE VIEW v (a, b) AS SELECT a, b FROM t WITH READ ONLY;',
      'CREATE UNIQUE INDEX idx ON t (a, b);',
      'CREATE SEQUENCE s START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;',
      'CREATE OR REPLACE PUBLIC SYNONYM syn FOR db.t;',
      "COMMENT ON TABLE t IS 'my table';",
      'EXPLAIN PLAN FOR SELECT * FROM t;',
      'GRANT SELECT, INSERT ON t TO u;',
      'REVOKE SELECT ON t FROM u;',
      'ALTER SESSION SET NLS_DATE_FORMAT = \'YYYY-MM-DD\';'
    ];

    validStatements.forEach(sql => {
      it(`should not find errors for "${sql}"`, () => {
        expect(oracleSyntaxParser.parseSyntax(sql, '')).toBeFalsy();
      });
    });
  });

  describe('Oracle PL/SQL statements', () => {
    const validPlSqlStatements = [
      // Anonymous blocks
      'BEGIN NULL; END;',
      'BEGIN\n  NULL;\nEND my_block;',
      'DECLARE\n  v_count NUMBER := 0;\nBEGIN\n  v_count := 1;\nEND;',
      // Declarations
      'DECLARE\n  v_count NUMBER(10) := 0;\n  v_name VARCHAR2(20) DEFAULT \'x\';\n  v_name2 emp.ename%TYPE;\n  v_row emp%ROWTYPE;\n  v_flag BOOLEAN NOT NULL := TRUE;\n  e_custom EXCEPTION;\nBEGIN\n  NULL;\nEND;',
      'DECLARE\n  c_max CONSTANT NUMBER := 10;\n  TYPE t_rec IS RECORD (a NUMBER, b VARCHAR2(10));\n  TYPE t_tab IS TABLE OF NUMBER INDEX BY PLS_INTEGER;\n  TYPE t_arr IS VARRAY(10) OF NUMBER;\n  SUBTYPE t_small IS PLS_INTEGER RANGE 1..10;\nBEGIN\n  NULL;\nEND;',
      'DECLARE\n  CURSOR c_emp IS SELECT * FROM emp;\n  CURSOR c_emp_dept(p_deptno NUMBER) IS SELECT * FROM emp WHERE deptno = p_deptno;\nBEGIN\n  NULL;\nEND;',
      'DECLARE\n  TYPE t_cur IS REF CURSOR RETURN emp%ROWTYPE;\n  v_cur t_cur;\nBEGIN\n  NULL;\nEND;',
      'DECLARE\n  PRAGMA AUTONOMOUS_TRANSACTION;\n  PRAGMA EXCEPTION_INIT(e_custom, -20001);\n  e_custom EXCEPTION;\nBEGIN\n  NULL;\nEND;',
      // Control flow
      'DECLARE\n  v NUMBER := 0;\nBEGIN\n  IF v = 0 THEN\n    v := 1;\n  ELSIF v > 0 THEN\n    v := 2;\n  ELSE\n    v := 3;\n  END IF;\nEND;',
      'DECLARE\n  v_result NUMBER;\nBEGIN\n  CASE v_mode\n    WHEN 1 THEN\n      v_result := 10;\n    WHEN 2 THEN\n      v_result := 20;\n    ELSE\n      v_result := 0;\n  END CASE;\nEND;',
      'BEGIN\n  LOOP\n    EXIT WHEN v > 10;\n  END LOOP;\n  WHILE v < 10 LOOP\n    v := v + 1;\n  END LOOP;\n  FOR i IN 1..10 LOOP\n    NULL;\n  END LOOP;\n  FOR i IN REVERSE 1..10 LOOP\n    CONTINUE WHEN i = 5;\n  END LOOP;\nEND;',
      'BEGIN\n  <<inner_block>>\n  BEGIN\n    NULL;\n  END inner_block;\n  GOTO done;\n  <<done>>\n  NULL;\nEND;',
      // Cursor handling
      'DECLARE\n  CURSOR c_emp IS SELECT * FROM emp;\n  v_row emp%ROWTYPE;\nBEGIN\n  OPEN c_emp;\n  FETCH c_emp INTO v_row;\n  CLOSE c_emp;\nEND;',
      'DECLARE\n  CURSOR c_emp IS SELECT * FROM emp;\n  v_row emp%ROWTYPE;\nBEGIN\n  OPEN c_emp;\n  FETCH c_emp BULK COLLECT INTO v_rows LIMIT 100;\n  CLOSE c_emp;\nEND;',
      'DECLARE\n  CURSOR c_emp IS SELECT * FROM emp;\n  v_row emp%ROWTYPE;\nBEGIN\n  OPEN c_emp FOR SELECT * FROM emp WHERE deptno = 10;\n  CLOSE c_emp;\nEND;',
      // Embedded SQL
      'BEGIN\n  SELECT ename INTO v_name FROM emp WHERE empno = 1;\n  SELECT ename BULK COLLECT INTO v_names FROM emp;\nEND;',
      'BEGIN\n  INSERT INTO emp (ename) VALUES (\'x\');\n  UPDATE emp SET sal = sal * 1.1 WHERE deptno = 10;\n  DELETE FROM emp WHERE sal < 100;\n  MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a;\nEND;',
      // Dynamic SQL, bulk DML and other statements
      'BEGIN\n  EXECUTE IMMEDIATE \'TRUNCATE TABLE t\';\n  EXECUTE IMMEDIATE \'DELETE FROM t WHERE id = :1\' USING p_id;\n  EXECUTE IMMEDIATE \'SELECT a FROM t\' INTO v_a;\nEND;',
      'BEGIN\n  FORALL i IN 1..10\n    INSERT INTO t (a) VALUES (i);\nEND;',
      'BEGIN\n  FORALL i IN INDICES OF v_tab\n    DELETE FROM t WHERE id = v_tab(i);\nEND;',
      'BEGIN\n  COMMIT;\n  ROLLBACK;\n  SAVEPOINT before_update;\n  ROLLBACK TO before_update;\nEND;',
      'BEGIN\n  RAISE_APPLICATION_ERROR(-20001, \'error\');\n  pkg.proc(a => 1, b => 2);\n  dbms_output.put_line(\'hello\');\nEND;',
      // Exception handling
      'DECLARE\n  e_custom EXCEPTION;\nBEGIN\n  NULL;\nEXCEPTION\n  WHEN NO_DATA_FOUND THEN\n    NULL;\n  WHEN TOO_MANY_ROWS OR ZERO_DIVIDE THEN\n    RAISE;\n  WHEN e_custom THEN\n    RAISE e_custom;\n  WHEN OTHERS THEN\n    NULL;\nEND;',
      // Stored subprograms
      'CREATE OR REPLACE PROCEDURE p_add(a IN NUMBER, b IN NUMBER, c OUT NUMBER) IS\nBEGIN\n  c := a + b;\nEND p_add;',
      'CREATE OR REPLACE PROCEDURE p_noop AUTHID CURRENT_USER AS\nBEGIN\n  NULL;\nEND;',
      'CREATE OR REPLACE FUNCTION f_double(n IN NUMBER) RETURN NUMBER DETERMINISTIC IS\nBEGIN\n  RETURN n * 2;\nEND;',
      'CREATE OR REPLACE FUNCTION f_emp(p_id NUMBER) RETURN emp%ROWTYPE IS\n  v_row emp%ROWTYPE;\nBEGIN\n  SELECT * INTO v_row FROM emp WHERE id = p_id;\n  RETURN v_row;\nEND f_emp;',
      'CREATE OR REPLACE FUNCTION f_rows RETURN SYS_REFCURSOR PIPELINED IS\nBEGIN\n  PIPE ROW (1);\n  RETURN;\nEND;',
      'CREATE OR REPLACE TRIGGER trg_emp_bi\nBEFORE INSERT OR UPDATE OF sal ON emp\nFOR EACH ROW\nWHEN (NEW.id IS NOT NULL)\nBEGIN\n  :NEW.id := 1;\nEND;',
      'CREATE OR REPLACE PACKAGE pkg_emp AS\n  PROCEDURE p;\n  FUNCTION f RETURN NUMBER;\nEND pkg_emp;',
      'CREATE OR REPLACE PACKAGE BODY pkg_emp AS\n  PROCEDURE p IS\n  BEGIN\n    NULL;\n  END p;\n  FUNCTION f RETURN NUMBER IS\n  BEGIN\n    RETURN 1;\n  END f;\nEND pkg_emp;',
      'CREATE OR REPLACE TYPE BODY typ_emp AS\n  MEMBER PROCEDURE p IS\n  BEGIN\n    NULL;\n  END;\nEND;',
      // Nested declarations inside a block
      'DECLARE\n  v NUMBER;\n  PROCEDURE local_proc IS\n  BEGIN\n    NULL;\n  END local_proc;\n  FUNCTION local_func RETURN NUMBER IS\n  BEGIN\n    RETURN 1;\n  END local_func;\nBEGIN\n  local_proc;\nEND;'
    ];

    validPlSqlStatements.forEach(sql => {
      it(`should not find errors for "${sql.split('\n')[0]}"`, () => {
        expect(oracleSyntaxParser.parseSyntax(sql, '')).toBeFalsy();
      });
    });

    const invalidPlSqlStatements = [
      'BEGIN NULL;',
      'BEGIN IF x THEN NULL; END IF END;',
      'DECLARE v NUMBER BEGIN NULL; END;',
      'CREATE OR REPLACE PROCEDURE p IS BEGIN NULL END;'
    ];

    invalidPlSqlStatements.forEach(sql => {
      it(`should find errors for "${sql}"`, () => {
        expect(oracleSyntaxParser.parseSyntax(sql, '')).toBeTruthy();
      });
    });
  });

  describe('Oracle identifiers, literals and statements', () => {
    const validStatements = [
      // Non-reserved keywords as identifiers
      'SELECT type, next, first, last, key, function, read, list, cache, enable, force, plan, rename, replace FROM t;',
      'SELECT rowid, urowid FROM emp;',
      'SELECT * FROM type WHERE next = 1;',
      'CREATE TABLE k (first NUMBER, last NUMBER, key NUMBER, function VARCHAR2(10));',
      'CREATE TABLE t (compile NUMBER, online NUMBER, object NUMBER);',
      // $ and # in identifiers
      'SELECT * FROM v$session;',
      'SELECT * FROM sys.v_$session;',
      'SELECT emp#1.col$ FROM emp#1;',
      // Numeric literals
      'SELECT 1.5E-3, 1.5E+3, 1.5E3, 10f, 1.5D, 10d, 1 FROM dual;',
      // Expressions in VALUES lists
      'INSERT INTO t VALUES (-1);',
      'INSERT INTO t VALUES (1, 2 + 3, -x.y, SYSDATE);',
      'MERGE INTO t USING s ON (t.id = s.id) WHEN NOT MATCHED THEN INSERT (id) VALUES (-1);',
      // DROP / ALTER of PL/SQL and other objects
      'DROP PROCEDURE p;',
      'DROP FUNCTION f;',
      'DROP PACKAGE pkg;',
      'DROP PACKAGE BODY pkg;',
      'DROP TRIGGER trg;',
      'DROP TYPE t;',
      'DROP TYPE BODY t;',
      'ALTER VIEW v COMPILE;',
      'ALTER INDEX i REBUILD;',
      'ALTER INDEX i REBUILD ONLINE;',
      'ALTER INDEX i RENAME TO j;',
      'ALTER SEQUENCE s INCREMENT BY 2;',
      'ALTER PROCEDURE p COMPILE;',
      'ALTER TRIGGER trg ENABLE;',
      'ALTER TRIGGER trg RENAME TO trg2;',
      'ALTER PACKAGE BODY pkg COMPILE;',
      'ALTER TABLE t DROP COLUMN a CASCADE CONSTRAINTS;',
      'ALTER TABLE t DROP (a, b) CASCADE CONSTRAINTS;',
      // Object type specs
      'CREATE OR REPLACE TYPE t AS OBJECT (a NUMBER, b VARCHAR2(10));',
      'CREATE OR REPLACE TYPE t AS OBJECT (a NUMBER, MEMBER FUNCTION f RETURN NUMBER, MEMBER PROCEDURE p);',
      'CREATE OR REPLACE TYPE t AS OBJECT (a NUMBER, STATIC FUNCTION f RETURN NUMBER);',
      'CREATE OR REPLACE TYPE t AS VARRAY(5) OF VARCHAR2(10);',
      'CREATE OR REPLACE TYPE t AS TABLE OF NUMBER;'
    ];

    validStatements.forEach(sql => {
      it(`should not find errors for "${sql}"`, () => {
        expect(oracleSyntaxParser.parseSyntax(sql, '')).toBeFalsy();
      });
    });

    it('should still find errors for an invalid statement', () => {
      expect(oracleSyntaxParser.parseSyntax('SELECT * FROM v$session WHERE;', '')).toBeTruthy();
    });
  });
});
