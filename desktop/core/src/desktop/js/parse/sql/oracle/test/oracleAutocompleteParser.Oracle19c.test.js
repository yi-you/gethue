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
import oracleSyntaxParser from '../oracleSyntaxParser';

// Coverage audit of the Oracle 19c SQL grammar (syntax parser + autocomplete parser).
// Every feature in the oracle-support-plan.md section 1.2 / 1.3 is covered by a
// "parses without errors" case, plus completion / location assertions for the
// interesting cursor positions. Known gaps are kept at the bottom of the file in a
// describe.skip block so they stay traceable without turning the suite red.

describe('oracleAutocompleteParser.js Oracle 19c SQL', () => {
  beforeAll(() => {
    oracleAutocompleteParser.yy.parseError = function (msg) {
      throw Error(msg);
    };
  });

  const assertAutoComplete = testDefinition => {
    const debug = false;
    expect(
      oracleAutocompleteParser.parseSql(
        testDefinition.beforeCursor,
        testDefinition.afterCursor,
        debug
      )
    ).toEqualDefinition(testDefinition);
  };

  // Checks the statement with the syntax parser and the autocomplete parser, both must
  // accept the statement without reporting an error.
  const assertValidStatement = sql => {
    expect(oracleSyntaxParser.parseSyntax(sql, '')).toBeFalsy();
    assertAutoComplete({
      beforeCursor: sql,
      afterCursor: '',
      noErrors: true,
      containsKeywords: ['SELECT'],
      expectedResult: {
        lowerCase: false
      }
    });
  };

  const assertLocations = function (options) {
    assertAutoComplete({
      beforeCursor: options.beforeCursor,
      afterCursor: options.afterCursor || '',
      locationsOnly: true,
      noErrors: true,
      expectedLocations: options.expectedLocations,
      expectedDefinitions: options.expectedDefinitions
    });
  };

  // Generates one "should parse" test case per statement.
  const assertValidStatements = (describeName, statements) => {
    describe(describeName, () => {
      statements.forEach(sql => {
        it(`should parse "${sql}"`, () => {
          assertValidStatement(sql);
        });
      });
    });
  };

  assertValidStatements('Hierarchical queries', [
    'SELECT LEVEL, ename FROM emp START WITH mgr IS NULL CONNECT BY PRIOR empno = mgr;',
    'SELECT empno, ename FROM emp START WITH empno = 7839 CONNECT BY NOCYCLE PRIOR empno = mgr ORDER SIBLINGS BY ename;',
    'SELECT empno, ename FROM emp CONNECT BY PRIOR empno = mgr START WITH empno = 7839;',
    'SELECT empno, ename FROM emp CONNECT BY NOCYCLE PRIOR empno = mgr;',
    "SELECT CONNECT_BY_ROOT ename AS root_ename, SYS_CONNECT_BY_PATH(ename, '/') AS path, LEVEL FROM emp CONNECT BY PRIOR empno = mgr;",
    'SELECT LEVEL FROM dual CONNECT BY LEVEL <= 5;',
    'SELECT ROWNUM FROM dual CONNECT BY LEVEL <= 5;',
    'SELECT ename FROM emp START WITH mgr IS NULL CONNECT BY PRIOR empno = mgr ORDER SIBLINGS BY LEVEL DESC;',
    'SELECT e.ename, LEVEL FROM emp e START WITH e.mgr IS NULL CONNECT BY PRIOR e.empno = e.mgr;',
    'SELECT ename FROM emp e START WITH e.mgr IS NULL CONNECT BY NOCYCLE PRIOR e.empno = e.mgr ORDER SIBLINGS BY e.ename;'
  ]);

  assertValidStatements('Row limiting and locking', [
    'SELECT * FROM t WHERE ROWNUM <= 10;',
    'SELECT * FROM t WHERE ROWNUM < 10 ORDER BY id;',
    'SELECT * FROM (SELECT * FROM t ORDER BY id DESC) WHERE ROWNUM <= 3;',
    'SELECT * FROM t FETCH FIRST 10 ROWS ONLY;',
    'SELECT * FROM t FETCH NEXT 10 ROWS ONLY;',
    'SELECT * FROM t FETCH FIRST 1 ROW ONLY;',
    'SELECT * FROM t FETCH FIRST 50 PERCENT ROWS ONLY;',
    'SELECT * FROM t FETCH FIRST 10 ROWS WITH TIES;',
    'SELECT * FROM t OFFSET 5 ROWS;',
    'SELECT * FROM t OFFSET 5 ROWS FETCH NEXT 10 ROWS ONLY;',
    'SELECT * FROM t ORDER BY id OFFSET 10 ROWS FETCH FIRST 5 ROWS ONLY;',
    'SELECT * FROM t WHERE id = 1 ORDER BY id FETCH NEXT 1 ROWS ONLY;',
    'SELECT * FROM t FOR UPDATE;',
    'SELECT * FROM t WHERE id = 1 FOR UPDATE;',
    'SELECT * FROM t FOR UPDATE OF t.id;',
    'SELECT * FROM t FOR UPDATE OF t.id, t.name NOWAIT;',
    'SELECT * FROM t FOR UPDATE OF id SKIP LOCKED;',
    'SELECT * FROM t FOR UPDATE WAIT 10;',
    'SELECT * FROM t WHERE id = 1 FOR UPDATE OF id SKIP LOCKED;'
  ]);

  assertValidStatements('Analytic and aggregate functions', [
    'SELECT AVG(x) OVER (PARTITION BY y ORDER BY z ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) FROM t;',
    'SELECT AVG(x) OVER (PARTITION BY y ORDER BY z RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) FROM t;',
    'SELECT AVG(x) OVER (PARTITION BY y ORDER BY z ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING) FROM t;',
    'SELECT AVG(x) OVER (PARTITION BY y ORDER BY z ROWS BETWEEN CURRENT ROW AND UNBOUNDED FOLLOWING) FROM t;',
    'SELECT SUM(x) OVER (PARTITION BY y) FROM t;',
    'SELECT SUM(x) OVER (ORDER BY z) FROM t;',
    'SELECT SUM(x) OVER () FROM t;',
    'SELECT SUM(x) OVER (PARTITION BY y ORDER BY z ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING), RANK() OVER (ORDER BY x), DENSE_RANK() OVER (ORDER BY x), ROW_NUMBER() OVER (ORDER BY x) FROM t;',
    'SELECT LAG(x) OVER (ORDER BY y), LEAD(x, 1, 0) OVER (ORDER BY y), FIRST_VALUE(x) OVER (ORDER BY y), LAST_VALUE(x) OVER (ORDER BY y) FROM t;',
    'SELECT SUM(x) KEEP (DENSE_RANK FIRST ORDER BY y) FROM t;',
    'SELECT SUM(x) KEEP (DENSE_RANK LAST ORDER BY y DESC) FROM t;',
    'SELECT MIN(x) KEEP (DENSE_RANK FIRST ORDER BY y) FROM t;',
    "SELECT LISTAGG(name, ',') WITHIN GROUP (ORDER BY name) FROM t;",
    'SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY x) FROM t;',
    'SELECT MEDIAN(x) FROM t;',
    'SELECT COUNT(DISTINCT x) FROM t;',
    'SELECT deptno, COUNT(*) FROM emp GROUP BY deptno HAVING COUNT(*) > 1;',
    'SELECT deptno, SUM(sal) KEEP (DENSE_RANK FIRST ORDER BY sal) FROM emp GROUP BY deptno ORDER BY deptno;',
    "SELECT LISTAGG(ename, ',') WITHIN GROUP (ORDER BY ename) FROM emp;",
    'SELECT x FROM t GROUP BY ROLLUP(x, y);',
    'SELECT x FROM t GROUP BY CUBE(x, y);',
    'SELECT e.deptno, SUM(e.sal) OVER (PARTITION BY e.deptno ORDER BY e.sal) FROM emp e;',
    'SELECT SUM(x) OVER (ORDER BY z ROWS UNBOUNDED PRECEDING) FROM t;',
    'SELECT SUM(x) OVER (ORDER BY z RANGE UNBOUNDED PRECEDING) FROM t;',
    'SELECT SUM(x) OVER (ORDER BY z ROWS CURRENT ROW) FROM t;',
    'SELECT SUM(x) OVER (ORDER BY z RANGE CURRENT ROW) FROM t;',
    'SELECT PERCENT_RANK() OVER (ORDER BY x) FROM t;',
    'SELECT NTILE(4) OVER (ORDER BY x) FROM t;',
    'SELECT CUME_DIST() OVER (ORDER BY x) FROM t;',
    'SELECT LAST_VALUE(x IGNORE NULLS) OVER (ORDER BY y) FROM t;',
    'SELECT LAG(x IGNORE NULLS) OVER (ORDER BY y) FROM t;',
    'SELECT LAG(x) IGNORE NULLS OVER (ORDER BY y) FROM t;',
    'SELECT FIRST_VALUE(x RESPECT NULLS) OVER (ORDER BY y) FROM t;',
    "SELECT LISTAGG(name, ',') ON OVERFLOW TRUNCATE WITHIN GROUP (ORDER BY name) FROM t;",
    "SELECT LISTAGG(DISTINCT name, ',') WITHIN GROUP (ORDER BY name) FROM t;",
    'SELECT x FROM t GROUP BY GROUPING SETS ((x), (y), ());'
  ]);

  assertValidStatements('Set operators', [
    'SELECT a FROM t1 UNION SELECT a FROM t2;',
    'SELECT a FROM t1 UNION ALL SELECT a FROM t2;',
    'SELECT a FROM t1 INTERSECT SELECT a FROM t2;',
    'SELECT a FROM t1 MINUS SELECT a FROM t2;',
    'SELECT a FROM t1 UNION ALL SELECT a FROM t2 MINUS SELECT a FROM t3 INTERSECT SELECT a FROM t4;',
    'SELECT a, b FROM t1 UNION ALL SELECT a, b FROM t2 ORDER BY a;',
    'SELECT a FROM t1 UNION ALL (SELECT a FROM t2 ORDER BY a);',
    'SELECT a FROM t1 WHERE x = 1 UNION ALL SELECT a FROM t2 WHERE y = 2;',
    'SELECT a FROM t1 UNION ALL SELECT a FROM t2 FETCH FIRST 5 ROWS ONLY;',
    'SELECT deptno FROM emp UNION SELECT deptno FROM dept;'
  ]);

  assertValidStatements('WITH clause / CTEs', [
    'WITH t AS (SELECT 1 AS n FROM dual) SELECT n FROM t;',
    'WITH t (n) AS (SELECT 1 FROM dual) SELECT n FROM t;',
    'WITH a AS (SELECT 1 AS x FROM dual), b AS (SELECT 2 AS y FROM dual) SELECT x, y FROM a, b;',
    'WITH a AS (SELECT 1 AS x FROM dual), b AS (SELECT x FROM a) SELECT * FROM b;',
    'WITH t (n) AS (SELECT 1 FROM dual UNION ALL SELECT n + 1 FROM t WHERE n < 10) SELECT n FROM t;',
    'WITH t (n) AS (SELECT 1 FROM dual UNION ALL SELECT n + 1 FROM t WHERE n < 10) SELECT n FROM t WHERE n < 5;',
    'WITH e AS (SELECT * FROM emp WHERE deptno = 10) SELECT * FROM e UNION ALL SELECT * FROM e;',
    'WITH t AS (SELECT 1 FROM dual) SELECT * FROM t, dual WHERE t.dummy = dual.dummy;',
    'SELECT * FROM (WITH t AS (SELECT 1 FROM dual) SELECT * FROM t);',
    'WITH t AS (SELECT 1 FROM dual) INSERT INTO s SELECT * FROM t;'
  ]);

  assertValidStatements('INSERT ALL / FIRST and RETURNING', [
    'INSERT ALL INTO t1 (a) VALUES (1) INTO t2 (a) VALUES (2) SELECT * FROM dual;',
    'INSERT ALL INTO t1 (a) VALUES (1) INTO t2 (a) VALUES (2) INTO t3 (a) VALUES (3) SELECT * FROM dual;',
    'INSERT FIRST WHEN x > 1 THEN INTO t1 (a) VALUES (1) ELSE INTO t2 (a) VALUES (2) SELECT * FROM dual;',
    'INSERT FIRST WHEN x > 1 THEN INTO t1 (a) VALUES (1) WHEN x > 2 THEN INTO t2 (a) VALUES (2) SELECT * FROM dual;',
    'INSERT ALL WHEN x > 1 THEN INTO t1 (a) VALUES (1) WHEN x > 2 THEN INTO t2 (a) VALUES (2) SELECT * FROM dual;',
    'INSERT ALL WHEN x > 1 THEN INTO t1 (a) VALUES (1) ELSE INTO t2 (a) VALUES (2) SELECT * FROM dual;',
    'INSERT INTO t (a) VALUES (1) RETURNING a INTO :a;',
    'INSERT INTO t (a) VALUES (1) RETURNING a, b INTO :a, :b;',
    'INSERT INTO t VALUES (1) RETURNING id INTO :id;',
    'UPDATE t SET a = 1 WHERE id = 2 RETURNING a INTO :a;',
    'UPDATE t SET a = 1 WHERE id = 2 RETURNING a, b INTO :a, :b;',
    'DELETE FROM t WHERE id = 2 RETURNING a INTO :a;',
    'UPDATE t SET a = 1 WHERE id = 2 RETURNING a BULK COLLECT INTO :a;'
  ]);

  assertValidStatements('MERGE', [
    'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a WHEN NOT MATCHED THEN INSERT (id, a) VALUES (s.id, s.a);',
    'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a DELETE WHERE t.a = 0 WHEN NOT MATCHED THEN INSERT (id, a) VALUES (s.id, s.a);',
    'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a WHERE s.a > 0 DELETE WHERE t.a = 0;',
    'MERGE INTO t USING s ON (t.id = s.id) WHEN NOT MATCHED THEN INSERT (id, a) VALUES (s.id, s.a) WHERE s.a > 0;',
    'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN DELETE;',
    'MERGE INTO t t USING (SELECT id, a FROM s) s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a;',
    'MERGE INTO t USING s ON (t.id = s.id) WHEN NOT MATCHED BY TARGET THEN INSERT (id, a) VALUES (s.id, s.a);'
  ]);

  assertValidStatements('PIVOT / UNPIVOT', [
    "SELECT * FROM (SELECT dept, job, sal FROM emp) PIVOT (SUM(sal) FOR job IN ('CLERK', 'ANALYST'));",
    'SELECT * FROM sales PIVOT (SUM(amount) FOR month IN (1, 2));',
    'SELECT * FROM sales PIVOT (SUM(amount) AS total FOR month IN (1, 2));',
    'SELECT * FROM sales PIVOT (SUM(amount), COUNT(*) FOR month IN (1, 2));',
    'SELECT * FROM sales UNPIVOT (amount FOR month IN (jan, feb));',
    'SELECT * FROM sales UNPIVOT (amount FOR month IN (jan AS jan_amount, feb AS feb_amount));',
    'SELECT * FROM sales UNPIVOT INCLUDE NULLS (amount FOR month IN (jan, feb));',
    'SELECT * FROM sales UNPIVOT EXCLUDE NULLS (amount FOR month IN (jan, feb));',
    'SELECT * FROM sales PIVOT (SUM(amount) FOR month IN (1 AS jan, 2 AS feb));',
    'SELECT * FROM sales PIVOT (SUM(amount) FOR month IN (1, 2)) WHERE amount > 0;',
    'SELECT * FROM sales PIVOT (SUM(amount) FOR (month, year) IN ((1, 2)));',
    'SELECT * FROM sales UNPIVOT ((amount, qty) FOR month IN ((1, 2), (3, 4)));'
  ]);

  assertValidStatements('(+) outer join', [
    'SELECT * FROM a, b WHERE a.id = b.id(+);',
    'SELECT * FROM a, b WHERE a.id(+) = b.id;',
    'SELECT * FROM a, b WHERE a.id = b.id(+) AND b.x(+) = 1;',
    'SELECT e.ename, d.dname FROM emp e, dept d WHERE e.deptno = d.deptno(+);',
    'SELECT e.ename, d.dname FROM emp e, dept d WHERE e.deptno(+) = d.deptno;',
    'SELECT * FROM a, b, c WHERE a.id = b.id(+) AND b.id = c.id(+);',
    'SELECT * FROM a JOIN b ON a.x = b.x(+);',
    'SELECT * FROM a, b WHERE a.id = b.id(+) ORDER BY a.id;',
    'SELECT * FROM a JOIN b USING (x);'
  ]);

  assertValidStatements('Expressions', [
    "SELECT * FROM t WHERE x LIKE 'a%' ESCAPE '\\';",
    "SELECT * FROM t WHERE x NOT LIKE 'a%' ESCAPE '\\';",
    "SELECT INTERVAL '1' YEAR FROM dual;",
    "SELECT INTERVAL '1-2' YEAR TO MONTH FROM dual;",
    "SELECT INTERVAL '1 2:3' DAY TO MINUTE FROM dual;",
    "SELECT INTERVAL '5' HOUR FROM dual;",
    "SELECT SYSDATE + INTERVAL '1' DAY FROM dual;",
    "SELECT EXTRACT(YEAR FROM DATE '2020-01-01') FROM dual;",
    "SELECT EXTRACT(HOUR FROM TIMESTAMP '2020-01-01 00:00:00') FROM dual;",
    'SELECT * FROM t ORDER BY x NULLS LAST, y NULLS FIRST;',
    'SELECT * FROM t ORDER BY x ASC NULLS FIRST;',
    'SELECT * FROM t ORDER BY x DESC NULLS LAST;',
    'SELECT * FROM t WHERE (x, y) = ((1, 2));',
    'SELECT * FROM t WHERE (x, y) IN (SELECT a, b FROM s);',
    'SELECT * FROM t WHERE (x, y) IN ((1, 2), (3, 4));'
  ]);

  assertValidStatements('Sampling and flashback queries', [
    'SELECT * FROM t SAMPLE(10);',
    'SELECT * FROM t SAMPLE BLOCK (10) SEED (42);',
    "SELECT * FROM t AS OF TIMESTAMP SYSTIMESTAMP - INTERVAL '1' DAY;",
    'SELECT * FROM t AS OF SCN 12345;',
    'SELECT * FROM t VERSIONS BETWEEN TIMESTAMP MINVALUE AND MAXVALUE;'
  ]);

  assertValidStatements('Lexical elements', [
    "SELECT q'[Hello; ' World]' FROM dual;",
    "SELECT q'{Hello; World}' FROM dual;",
    "SELECT q'(Hello; World)' FROM dual;",
    "SELECT q'<Hello; World>' FROM dual;",
    "SELECT q'[it''s]' FROM dual;",
    "SELECT Q'[Hello]' FROM dual;",
    "SELECT nq'[a;b]' FROM dual;",
    "SELECT NQ'[a;b]' FROM dual;",
    "SELECT N'abc' FROM dual;",
    "SELECT n'abc' FROM dual;",
    "SELECT N'it''s' FROM dual;",
    "SELECT q'[a]' || N'b' || q'<c>' FROM dual;",
    'SELECT :name, :1, :2 FROM dual;',
    'SELECT * FROM t WHERE a = :a AND b = :1;',
    'SELECT &name FROM dual;',
    "SELECT '&name' FROM dual;",
    'SELECT * FROM t WHERE x = &name;',
    "SELECT q'!a;b!' FROM dual;",
    "SELECT q'Xa;bX' FROM dual;",
    'SELECT &&name FROM dual;',
    'SELECT &1 FROM dual;',
    'SELECT * FROM t WHERE x = &&name;',
    'SELECT * FROM t WHERE x = &1;',
    'SELECT &name. FROM dual;',
    "SELECT REPLACE('a', 'a', 'b') FROM dual;",
    'SELECT ROWID, UROWID FROM t;',
    'SELECT * FROM emp WHERE rowid = :rid;',
    'SELECT /*+ FULL(t) */ * FROM t;',
    'SELECT /*+ leading(e d) use_nl(d) */ * FROM e, d;',
    'SELECT * FROM t WHERE /*+ hint */ x = 1;',
    "SELECT 'a' || 'b' AS c FROM dual;",
    "SELECT '''' FROM dual;",
    "SELECT '''', q'[']', N'''', nq'[']' FROM dual;",
    "SELECT * FROM emp WHERE ename = 'O''Brien';",
    "SELECT 'it''s' AS c FROM dual;",
    "SELECT N'it''s' AS c FROM dual;",
    'SELECT "My""Table".col FROM "My""Table";',
    "SELECT q'<Hello; World>' AS c FROM dual;"
  ]);

  assertValidStatements('CREATE TABLE', [
    'CREATE TABLE t (id NUMBER GENERATED ALWAYS AS IDENTITY, name VARCHAR2(50));',
    'CREATE TABLE t (id NUMBER GENERATED BY DEFAULT AS IDENTITY, name VARCHAR2(50));',
    'CREATE TABLE t (id NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY, name VARCHAR2(50));',
    'CREATE TABLE t (id NUMBER GENERATED ALWAYS AS IDENTITY (START WITH 1 INCREMENT BY 1 CACHE 20 NOCYCLE));',
    'CREATE TABLE t (id NUMBER GENERATED ALWAYS AS IDENTITY MINVALUE 1 MAXVALUE 100 NOCACHE ORDER);',
    'CREATE TABLE t (id NUMBER GENERATED BY DEFAULT AS IDENTITY (START WITH 100 INCREMENT BY -1 NOCACHE CYCLE NOORDER));',
    "CREATE TABLE t (id NUMBER, dt DATE) PARTITION BY RANGE (dt) (PARTITION p1 VALUES LESS THAN (DATE '2020-01-01'), PARTITION p2 VALUES LESS THAN (MAXVALUE));",
    "CREATE TABLE t (id NUMBER, region VARCHAR2(10)) PARTITION BY LIST (region) (PARTITION p1 VALUES ('A', 'B'), PARTITION p2 VALUES (DEFAULT));",
    'CREATE TABLE t (id NUMBER) PARTITION BY HASH (id) PARTITIONS 4;',
    'CREATE TABLE t (id NUMBER) PARTITION BY HASH (id) (PARTITION p1, PARTITION p2);',
    'CREATE TABLE t (id NUMBER) PARTITION BY RANGE (id) SUBPARTITION BY HASH (id) SUBPARTITIONS 2 (PARTITION p1 VALUES LESS THAN (10));',
    'CREATE GLOBAL TEMPORARY TABLE t (id NUMBER) ON COMMIT PRESERVE ROWS;',
    'CREATE GLOBAL TEMPORARY TABLE t (id NUMBER) ON COMMIT DELETE ROWS;',
    'CREATE TABLE t AS SELECT * FROM s;',
    'CREATE TABLE t AS SELECT a, b AS c FROM s WHERE a = 1;',
    "CREATE TABLE t (id NUMBER(10) PRIMARY KEY, name VARCHAR2(100) NOT NULL, created DATE DEFAULT SYSDATE, status VARCHAR2(10) CHECK (status IN ('A', 'B')), CONSTRAINT uk_name UNIQUE (name));",
    'CREATE TABLE t (id NUMBER, CONSTRAINT pk PRIMARY KEY (id), CONSTRAINT fk FOREIGN KEY (id) REFERENCES p (id) ON DELETE CASCADE);',
    'CREATE TABLE t (id NUMBER) TABLESPACE users STORAGE (INITIAL 1M NEXT 1M);',
    'CREATE TABLE scott.t (id NUMBER);',
    'CREATE TABLE "My Table" (id NUMBER, "My Col" VARCHAR2(10));',
    'CREATE TABLE t (id NUMBER, doc CLOB, img BLOB, raw_data RAW(16), ts TIMESTAMP, ts_tz TIMESTAMP WITH TIME ZONE, iv INTERVAL YEAR TO MONTH);'
  ]);

  assertValidStatements('ALTER TABLE', [
    'ALTER TABLE t ADD (c1 NUMBER, c2 VARCHAR2(10));',
    'ALTER TABLE t ADD c1 NUMBER;',
    'ALTER TABLE t ADD (CONSTRAINT pk PRIMARY KEY (id));',
    'ALTER TABLE t ADD CONSTRAINT pk PRIMARY KEY (id);',
    'ALTER TABLE t ADD CONSTRAINT fk FOREIGN KEY (id) REFERENCES p (id);',
    'ALTER TABLE t ADD CONSTRAINT ck CHECK (x > 0);',
    'ALTER TABLE t ADD (c1 NUMBER DEFAULT 0 NOT NULL);',
    'ALTER TABLE t ADD (c1 NUMBER GENERATED ALWAYS AS IDENTITY);',
    'ALTER TABLE t MODIFY (c1 VARCHAR2(20));',
    'ALTER TABLE t MODIFY (c1 VARCHAR2(20) DEFAULT 0 NOT NULL);',
    'ALTER TABLE t MODIFY c1 NOT NULL;',
    'ALTER TABLE t MODIFY c1 DEFAULT 0;',
    'ALTER TABLE t ENABLE PRIMARY KEY;',
    'ALTER TABLE t MOVE TABLESPACE users;',
    'ALTER TABLE t DROP COLUMN c1;',
    'ALTER TABLE t DROP (c1, c2);',
    'ALTER TABLE t DROP CONSTRAINT pk;',
    'ALTER TABLE t DROP CONSTRAINT pk CASCADE;',
    'ALTER TABLE t DROP PRIMARY KEY CASCADE;',
    'ALTER TABLE t RENAME COLUMN a TO b;',
    'ALTER TABLE t RENAME TO t2;',
    'ALTER TABLE t RENAME CONSTRAINT a TO b;',
    'ALTER TABLE t ENABLE CONSTRAINT pk;',
    'ALTER TABLE t DISABLE CONSTRAINT pk;',
    'ALTER TABLE t DISABLE CONSTRAINT pk CASCADE;',
    'ALTER TABLE t ENABLE ALL TRIGGERS;',
    'ALTER TABLE t DISABLE ALL TRIGGERS;',
    'ALTER TABLE t SET UNUSED COLUMN c1;',
    'ALTER TABLE t ADD (c1 NUMBER, c2 NUMBER) ADD CONSTRAINT pk PRIMARY KEY (c1);',
    'ALTER TABLE scott.t ADD (c1 NUMBER);',
    'ALTER TABLE t ADD (c1 NUMBER);'
  ]);

  assertValidStatements('Other DDL', [
    'CREATE OR REPLACE VIEW v (a, b) AS SELECT a, b FROM t WITH READ ONLY;',
    'CREATE VIEW v AS SELECT * FROM t;',
    'CREATE OR REPLACE VIEW v AS SELECT * FROM t;',
    'CREATE OR REPLACE FORCE VIEW v AS SELECT * FROM t;',
    'CREATE OR REPLACE NOFORCE VIEW v AS SELECT * FROM t;',
    'CREATE FORCE VIEW v AS SELECT * FROM t;',
    'CREATE OR REPLACE EDITIONABLE VIEW v AS SELECT * FROM t;',
    'CREATE OR REPLACE NONEDITIONABLE VIEW v AS SELECT * FROM t;',
    'CREATE UNIQUE INDEX idx ON t (a, b) TABLESPACE users;',
    'CREATE UNIQUE INDEX idx ON t (CASE WHEN a > 0 THEN 1 ELSE 0 END);',
    'CREATE INDEX idx ON t (UPPER(a));',
    'CREATE INDEX idx ON t (a ASC, b DESC);',
    'CREATE BITMAP INDEX idx ON t (a);',
    'CREATE UNIQUE INDEX idx ON t (a) ONLINE;',
    'CREATE INDEX scott.idx ON scott.t (a);',
    'CREATE SEQUENCE s START WITH 1 INCREMENT BY 1 CACHE 20 NOCYCLE;',
    'CREATE SEQUENCE s START WITH 10 INCREMENT BY 2 MAXVALUE 1000 MINVALUE 1 NOCACHE CYCLE ORDER;',
    'CREATE SEQUENCE s NOCACHE NOORDER NOMAXVALUE NOMINVALUE;',
    'CREATE SEQUENCE s INCREMENT BY 1 START WITH 1 CACHE 10 NOCYCLE NOORDER;',
    'CREATE OR REPLACE SYNONYM syn FOR db.t;',
    'CREATE PUBLIC SYNONYM syn FOR t;',
    'CREATE OR REPLACE PUBLIC SYNONYM syn FOR db.t;',
    'CREATE SYNONYM syn FOR t;',
    "COMMENT ON TABLE t IS 'my table';",
    "COMMENT ON COLUMN t.c IS 'my col';",
    'EXPLAIN PLAN FOR SELECT * FROM t;',
    'EXPLAIN PLAN FOR INSERT INTO t SELECT * FROM s;',
    'EXPLAIN PLAN FOR UPDATE t SET a = 1 WHERE id = 1;',
    'EXPLAIN PLAN FOR DELETE FROM t WHERE id = 1;',
    "EXPLAIN PLAN SET STATEMENT_ID = 'x' FOR SELECT * FROM t;",
    'GRANT SELECT, INSERT ON t TO u;',
    'GRANT SELECT ON t TO u WITH GRANT OPTION;',
    'GRANT UPDATE (a) ON t TO u;',
    'REVOKE SELECT ON t FROM u;',
    'REVOKE SELECT ON t FROM u CASCADE CONSTRAINTS;',
    'GRANT SELECT ON t TO PUBLIC;',
    'REVOKE SELECT ON t FROM PUBLIC;',
    'ALTER SESSION SET NLS_DATE_FORMAT = \'YYYY-MM-DD\';',
    'ALTER SESSION SET CURRENT_SCHEMA = scott;',
    'ALTER SESSION SET ISOLATION_LEVEL SERIALIZABLE;',
    'ALTER SESSION CLOSE DATABASE LINK lnk;',
    'DROP INDEX idx;',
    'DROP SEQUENCE s;',
    'DROP SYNONYM syn;',
    'DROP PUBLIC SYNONYM syn;',
    'DROP VIEW v;',
    'DROP TABLE t CASCADE CONSTRAINTS PURGE;',
    'DROP TABLE t PURGE;',
    'TRUNCATE TABLE t DROP STORAGE;'
  ]);

  describe('Completions', () => {
    it('should suggest columns and functions for "SELECT * FROM emp e START WITH |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM emp e START WITH ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 'emp' }], alias: 'e' }]
          },
          suggestIdentifiers: [{ name: 'e.', type: 'alias' }]
        }
      });
    });

    it('should suggest columns, functions and START WITH for "SELECT * FROM emp CONNECT BY PRIOR |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM emp CONNECT BY PRIOR ',
        afterCursor: '',
        containsKeywords: ['START WITH'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 'emp' }] }]
          }
        }
      });
    });

    it('should suggest columns for "SELECT * FROM emp CONNECT BY NOCYCLE |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM emp CONNECT BY NOCYCLE ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 'emp' }] }]
          }
        }
      });
    });

    it('should suggest columns, order bys and analytic functions for "SELECT * FROM emp ORDER SIBLINGS BY |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM emp ORDER SIBLINGS BY ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestAnalyticFunctions: true,
          suggestColumns: {
            source: 'order by',
            tables: [{ identifierChain: [{ name: 'emp' }] }]
          },
          suggestOrderBys: {
            tables: [{ identifierChain: [{ name: 'emp' }] }]
          }
        }
      });
    });

    it('should suggest BY and SIBLINGS BY for "SELECT * FROM emp ORDER |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM emp ORDER ',
        afterCursor: '',
        containsKeywords: ['BY', 'SIBLINGS BY'],
        expectedResult: {
          lowerCase: false,
          suggestOrderBys: { prefix: 'BY', tables: [{ identifierChain: [{ name: 'emp' }] }] }
        }
      });
    });

    it('should suggest START WITH after a WHERE clause for "SELECT * FROM emp WHERE deptno = 10 START WITH |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM emp WHERE deptno = 10 START WITH ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 'emp' }] }]
          }
        }
      });
    });

    it('should suggest FETCH / FOR UPDATE and following clauses after a WHERE condition', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t WHERE x = 1 ',
        afterCursor: '',
        containsKeywords: ['GROUP BY', 'ORDER BY', 'FETCH', 'FOR UPDATE', 'UNION', 'AND', 'OR'],
        expectedResult: {
          lowerCase: false,
          suggestGroupBys: { prefix: 'GROUP BY', tables: [{ identifierChain: [{ name: 't' }] }] },
          suggestOrderBys: { prefix: 'ORDER BY', tables: [{ identifierChain: [{ name: 't' }] }] }
        }
      });
    });

    it('should suggest FIRST / NEXT / ROW / ROWS for "SELECT * FROM t FETCH |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t FETCH ',
        afterCursor: '',
        containsKeywords: ['FIRST', 'NEXT', 'ROW', 'ROWS'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest ONLY / WITH TIES for "SELECT * FROM t FETCH FIRST 10 ROWS |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t FETCH FIRST 10 ROWS ',
        afterCursor: '',
        containsKeywords: ['ONLY', 'WITH TIES'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest ROW / ROWS for "SELECT * FROM t OFFSET |" and after the offset', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t OFFSET ',
        afterCursor: '',
        containsKeywords: ['ROW', 'ROWS'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t OFFSET 5 ',
        afterCursor: '',
        containsKeywords: ['ROW', 'ROWS'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest FETCH / FOR UPDATE after the order by clause for "SELECT * FROM t ORDER BY id |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t ORDER BY id ',
        afterCursor: '',
        containsKeywords: ['FETCH', 'FOR UPDATE', 'UNION'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest OF / NOWAIT / WAIT / SKIP LOCKED for "SELECT * FROM t FOR UPDATE |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t FOR UPDATE ',
        afterCursor: '',
        containsKeywords: ['OF', 'NOWAIT', 'WAIT', 'SKIP LOCKED'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest columns for "SELECT * FROM emp FOR UPDATE OF |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM emp FOR UPDATE OF ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 'emp' }] }]
          }
        }
      });
    });

    it('should suggest comparison operators and clauses for "SELECT * FROM t WHERE ROWNUM |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t WHERE ROWNUM ',
        afterCursor: '',
        containsKeywords: ['<', '<=', '=', '>=', 'ORDER BY', 'FETCH'],
        expectedResult: {
          lowerCase: false,
          suggestGroupBys: { prefix: 'GROUP BY', tables: [{ identifierChain: [{ name: 't' }] }] },
          suggestOrderBys: { prefix: 'ORDER BY', tables: [{ identifierChain: [{ name: 't' }] }] },
          colRef: { identifierChain: [{ name: 't' }, { name: 'ROWNUM' }] },
          suggestColRefKeywords: {
            BOOLEAN: ['AND', 'OR'],
            NUMBER: ['+', '-', '*', '/', '%', 'DIV'],
            STRING: ['LIKE', 'NOT LIKE', 'REGEXP', 'RLIKE']
          }
        }
      });
    });

    it('should suggest PARTITION BY / ORDER BY for "SELECT AVG(x) OVER (|"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT AVG(x) OVER (',
        afterCursor: ') FROM t',
        containsKeywords: ['PARTITION BY', 'ORDER BY'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest columns for "SELECT AVG(x) OVER (PARTITION BY |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT AVG(x) OVER (PARTITION BY ',
        afterCursor: ') FROM t',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 't' }] }]
          },
          suggestAggregateFunctions: { tables: [] }
        }
      });
    });

    it('should suggest ORDER BY after the partition clause for "SELECT AVG(x) OVER (PARTITION BY y |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT AVG(x) OVER (PARTITION BY y ',
        afterCursor: ') FROM t',
        containsKeywords: ['ORDER BY'],
        expectedResult: {
          lowerCase: false,
          colRef: { identifierChain: [{ name: 't' }, { name: 'y' }] },
          suggestColRefKeywords: {
            BOOLEAN: ['AND', 'OR'],
            NUMBER: ['+', '-', '*', '/', '%', 'DIV'],
            STRING: ['LIKE', 'NOT LIKE', 'REGEXP', 'RLIKE']
          }
        }
      });
    });

    it('should suggest columns for "SELECT AVG(x) OVER (PARTITION BY y ORDER BY |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT AVG(x) OVER (PARTITION BY y ORDER BY ',
        afterCursor: ') FROM t',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 't' }] }]
          },
          suggestAggregateFunctions: { tables: [] }
        }
      });
    });

    it('should suggest ROWS BETWEEN / RANGE BETWEEN for "SELECT AVG(x) OVER (PARTITION BY y ORDER BY z |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT AVG(x) OVER (PARTITION BY y ORDER BY z ',
        afterCursor: ') FROM t',
        containsKeywords: ['ASC', 'DESC', 'ROWS BETWEEN', 'RANGE BETWEEN'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest BETWEEN for "SELECT AVG(x) OVER (PARTITION BY y ORDER BY z ROWS |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT AVG(x) OVER (PARTITION BY y ORDER BY z ROWS ',
        afterCursor: ') FROM t',
        containsKeywords: ['BETWEEN'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest CURRENT ROW / UNBOUNDED PRECEDING for "SELECT AVG(x) OVER (... ROWS BETWEEN |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT AVG(x) OVER (PARTITION BY y ORDER BY z ROWS BETWEEN ',
        afterCursor: ') FROM t',
        containsKeywords: ['CURRENT ROW', 'UNBOUNDED PRECEDING'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest CURRENT ROW / UNBOUNDED FOLLOWING for "SELECT AVG(x) OVER (... AND |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT AVG(x) OVER (PARTITION BY y ORDER BY z ROWS BETWEEN 1 PRECEDING AND ',
        afterCursor: ') FROM t',
        containsKeywords: ['CURRENT ROW', 'UNBOUNDED FOLLOWING'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest ORDER BY for "SELECT LISTAGG(name) WITHIN GROUP (|"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT LISTAGG(name) WITHIN GROUP (',
        afterCursor: ') FROM t',
        containsKeywords: ['ORDER BY'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest columns for "SELECT LISTAGG(name) WITHIN GROUP (ORDER BY |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT LISTAGG(name) WITHIN GROUP (ORDER BY ',
        afterCursor: ') FROM t',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 't' }] }]
          },
          suggestAnalyticFunctions: true
        }
      });
    });

    it('should suggest DENSE_RANK for "SELECT SUM(x) KEEP (|" and FIRST / LAST after DENSE_RANK', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT SUM(x) KEEP (',
        afterCursor: ') FROM t',
        containsKeywords: ['DENSE_RANK'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'SELECT SUM(x) KEEP (DENSE_RANK ',
        afterCursor: ') FROM t',
        containsKeywords: ['FIRST', 'LAST'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest ALL / DISTINCT / SELECT for "SELECT * FROM t UNION |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t UNION ',
        afterCursor: '',
        containsKeywords: ['ALL', 'DISTINCT', 'SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest SELECT for "SELECT * FROM t MINUS |" and "SELECT * FROM t INTERSECT |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t MINUS ',
        afterCursor: '',
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t INTERSECT ',
        afterCursor: '',
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest columns of the second table for "SELECT * FROM t UNION ALL SELECT | FROM s"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t UNION ALL SELECT ',
        afterCursor: ' FROM s',
        containsKeywords: ['*', 'CASE', 'FALSE', 'NULL', 'TRUE'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 's' }] }]
          },
          suggestAggregateFunctions: { tables: [{ identifierChain: [{ name: 's' }] }] },
          suggestAnalyticFunctions: true
        }
      });
    });

    it('should suggest CTE columns for "WITH t AS (SELECT 1 AS x FROM dual) SELECT | FROM t"', () => {
      assertAutoComplete({
        beforeCursor: 'WITH t AS (SELECT 1 AS x FROM dual) SELECT ',
        afterCursor: ' FROM t',
        containsKeywords: ['*', 'CASE', 'FALSE', 'NULL', 'TRUE'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ cte: 't' }] }]
          },
          suggestAggregateFunctions: { tables: [] },
          suggestAnalyticFunctions: true,
          commonTableExpressions: [{ alias: 't', columns: [{ alias: 'x', type: 'NUMBER' }] }],
          subQueries: [{ alias: 't', columns: [{ alias: 'x', type: 'NUMBER' }] }]
        }
      });
    });

    it('should suggest the explicit CTE column list for "WITH t (n) AS (SELECT 1 FROM dual) SELECT t.| FROM t"', () => {
      assertAutoComplete({
        beforeCursor: 'WITH t (n) AS (SELECT 1 FROM dual) SELECT t.',
        afterCursor: ' FROM t',
        containsKeywords: ['*'],
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ cte: 't' }] }]
          },
          commonTableExpressions: [
            { alias: 't', columnAliases: ['n'], columns: [{ type: 'NUMBER' }] }
          ],
          subQueries: [{ alias: 't', columnAliases: ['n'], columns: [{ type: 'NUMBER' }] }]
        }
      });
    });

    it('should suggest tables, databases and CTEs for "WITH t AS (SELECT 1 AS x FROM dual) SELECT * FROM |"', () => {
      assertAutoComplete({
        beforeCursor: 'WITH t AS (SELECT 1 AS x FROM dual) SELECT * FROM ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true },
          suggestCommonTableExpressions: [{ name: 't' }],
          commonTableExpressions: [{ alias: 't', columns: [{ alias: 'x', type: 'NUMBER' }] }]
        }
      });
    });

    it('should suggest SELECT after a CTE for "WITH t AS (SELECT 1 AS x FROM dual) |"', () => {
      assertAutoComplete({
        beforeCursor: 'WITH t AS (SELECT 1 AS x FROM dual) ',
        afterCursor: '',
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest INTO / WHEN for "INSERT ALL |" and "INSERT FIRST |"', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT ALL ',
        afterCursor: '',
        containsKeywords: ['INTO', 'WHEN'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'INSERT FIRST ',
        afterCursor: '',
        containsKeywords: ['INTO', 'WHEN'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest INTO for "INSERT ALL WHEN a > 0 THEN |" and after an ELSE', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT ALL WHEN a > 0 THEN ',
        afterCursor: '',
        containsKeywords: ['INTO'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'INSERT ALL WHEN a > 0 THEN INTO t VALUES (1) ELSE ',
        afterCursor: '',
        containsKeywords: ['INTO'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest ELSE / INTO / SELECT / WHEN after an INSERT ALL WHEN branch', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT ALL WHEN a > 0 THEN INTO t VALUES (1) ',
        afterCursor: '',
        containsKeywords: ['ELSE', 'INTO', 'SELECT', 'WHEN'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest SELECT / VALUES / WITH after an INSERT column list and ( after VALUES', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT INTO t (a) ',
        afterCursor: '',
        containsKeywords: ['SELECT', 'VALUES', 'WITH'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'INSERT INTO t (a) VALUES ',
        afterCursor: '',
        containsKeywords: ['('],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'INSERT INTO t VALUES ',
        afterCursor: '',
        containsKeywords: ['('],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest tables for "INSERT ALL INTO t (a) VALUES (1) INTO |"', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT ALL INTO t (a) VALUES (1) INTO ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest columns for "INSERT ALL INTO t (|) VALUES (1) SELECT * FROM dual"', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT ALL INTO t (',
        afterCursor: ') VALUES (1) SELECT * FROM dual',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest tables for "MERGE INTO |" and "MERGE INTO t USING |"', () => {
      assertAutoComplete({
        beforeCursor: 'MERGE INTO ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true }
        }
      });
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest columns for "MERGE INTO t USING s ON (t.|)"', () => {
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.',
        afterCursor: ')',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest MATCHED / NOT MATCHED and the actions for MERGE', () => {
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) WHEN ',
        afterCursor: '',
        containsKeywords: ['MATCHED', 'NOT MATCHED'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN ',
        afterCursor: '',
        containsKeywords: ['UPDATE', 'DELETE'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) WHEN NOT MATCHED THEN ',
        afterCursor: '',
        containsKeywords: ['INSERT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest columns for "MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET |"', () => {
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }, { identifierChain: [{ name: 's' }] }]
          },
          suggestIdentifiers: [
            { name: 't.', type: 'table' },
            { name: 's.', type: 'table' }
          ]
        }
      });
    });

    it('should suggest WHEN, WHERE and DELETE for "MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET a.x = \'\' wh"', () => {
      assertAutoComplete({
        beforeCursor:
          "MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET a.x = '' wh",
        afterCursor: '',
        containsKeywords: ['WHEN', 'WHERE', 'DELETE'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest remaining keywords for MERGE clauses', () => {
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE ',
        afterCursor: '',
        containsKeywords: ['SET'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) WHEN NOT MATCHED THEN INSERT (a) ',
        afterCursor: '',
        containsKeywords: ['VALUES'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor:
          'MERGE INTO t USING s ON (t.id = s.id) WHEN NOT MATCHED THEN INSERT (a) VALUES ',
        afterCursor: '',
        containsKeywords: ['('],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor:
          'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET a = 1 DELETE ',
        afterCursor: '',
        containsKeywords: ['WHERE'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor:
          'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET a = 1 WHERE s.a > 0 ',
        afterCursor: '',
        containsKeywords: ['DELETE', 'WHEN'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor:
          'MERGE INTO t USING s ON (t.id = s.id) WHEN NOT MATCHED THEN INSERT (a) VALUES (1) ',
        afterCursor: '',
        containsKeywords: ['WHEN', 'WHERE'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest columns and functions inside MERGE WHERE clauses', () => {
      const updateWhere = oracleAutocompleteParser.parseSql(
        'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET a = 1 WHERE ',
        '',
        false
      );
      expect(updateWhere.suggestKeywords.map(keyword => keyword.value)).toEqual(
        expect.arrayContaining(['EXISTS', 'NOT EXISTS'])
      );
      expect(updateWhere.suggestColumns).toBeDefined();
      expect(updateWhere.suggestFunctions).toBeDefined();

      const deleteWhere = oracleAutocompleteParser.parseSql(
        'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET a = 1 DELETE WHERE ',
        '',
        false
      );
      expect(deleteWhere.suggestKeywords.map(keyword => keyword.value)).toEqual(
        expect.arrayContaining(['EXISTS', 'NOT EXISTS'])
      );
      expect(deleteWhere.suggestColumns).toBeDefined();
      expect(deleteWhere.suggestFunctions).toBeDefined();

      const insertWhere = oracleAutocompleteParser.parseSql(
        'MERGE INTO t USING s ON (t.id = s.id) WHEN NOT MATCHED THEN INSERT (a) VALUES (1) WHERE ',
        '',
        false
      );
      expect(insertWhere.suggestColumns).toBeDefined();
      expect(insertWhere.suggestFunctions).toBeDefined();
    });

    it('should only suggest RETURNING after an UPDATE WHERE clause', () => {
      assertAutoComplete({
        beforeCursor: 'UPDATE t SET a = 1 WHERE id = 2 ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestKeywords: ['RETURNING']
        }
      });
    });

    it('should suggest tables for "SELECT * FROM a, b WHERE a.id = b.id(+) AND |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM a, b WHERE a.id = b.id(+) AND ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 'a' }] }, { identifierChain: [{ name: 'b' }] }]
          },
          suggestFilters: {
            tables: [{ identifierChain: [{ name: 'a' }] }, { identifierChain: [{ name: 'b' }] }]
          },
          suggestIdentifiers: [
            { name: 'a.', type: 'table' },
            { name: 'b.', type: 'table' }
          ]
        }
      });
    });

    it('should suggest columns of both tables after an outer join for "SELECT * FROM emp e, dept d WHERE e.deptno = d.deptno(+) ORDER BY |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM emp e, dept d WHERE e.deptno = d.deptno(+) ORDER BY ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestAnalyticFunctions: true,
          suggestColumns: {
            source: 'order by',
            tables: [
              { identifierChain: [{ name: 'emp' }], alias: 'e' },
              { identifierChain: [{ name: 'dept' }], alias: 'd' }
            ]
          },
          suggestOrderBys: {
            tables: [
              { identifierChain: [{ name: 'emp' }], alias: 'e' },
              { identifierChain: [{ name: 'dept' }], alias: 'd' }
            ]
          },
          suggestIdentifiers: [
            { name: 'e.', type: 'alias' },
            { name: 'd.', type: 'alias' }
          ]
        }
      });
    });

    it('should suggest tables with a closing quote for "SELECT * FROM "My Tab|"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM "My Tab',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: { appendBacktick: true },
          suggestDatabases: { appendDot: true, appendBacktick: true }
        }
      });
    });

    it('should suggest columns for "SELECT * FROM "My Table" WHERE |" and "SELECT * FROM "My Table" t WHERE t.|"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM "My Table" WHERE ',
        afterCursor: '',
        containsKeywords: ['EXISTS', 'NOT EXISTS'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 'My Table' }] }]
          },
          suggestFilters: {
            tables: [{ identifierChain: [{ name: 'My Table' }] }]
          }
        }
      });
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM "My Table" t WHERE t.',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 'My Table' }] }]
          }
        }
      });
    });

    it('should suggest tables of a schema for "SELECT * FROM scott.|" and columns for "SELECT * FROM scott.emp e WHERE e.|"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM scott.',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: { identifierChain: [{ name: 'scott' }] }
        }
      });
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM scott.emp e WHERE e.',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 'scott' }, { name: 'emp' }] }]
          }
        }
      });
    });

    it('should suggest columns for "SELECT e.| FROM emp e"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT e.',
        afterCursor: ' FROM emp e',
        containsKeywords: ['*'],
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 'emp' }] }]
          }
        }
      });
    });

    it('should suggest values and alias qualified columns for "SELECT * FROM emp e WHERE e.ename = |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM emp e WHERE e.ename = ',
        afterCursor: '',
        containsKeywords: ['CASE', 'FALSE', 'NULL', 'TRUE'],
        expectedResult: {
          lowerCase: false,
          suggestValues: {},
          colRef: { identifierChain: [{ name: 'emp' }, { name: 'ename' }] },
          suggestColumns: {
            types: ['COLREF'],
            source: 'where',
            tables: [{ identifierChain: [{ name: 'emp' }], alias: 'e' }]
          },
          suggestFunctions: { types: ['COLREF'] },
          suggestIdentifiers: [{ name: 'e.', type: 'alias' }]
        }
      });
    });

    it('should suggest columns, functions and filters for "SELECT /*+ hint */ * FROM t WHERE |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT /*+ hint */ * FROM t WHERE ',
        afterCursor: '',
        containsKeywords: ['EXISTS', 'NOT EXISTS'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 't' }] }]
          },
          suggestFilters: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest columns of the table for "SELECT NVL(|) FROM emp"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT NVL(',
        afterCursor: ') FROM emp',
        containsKeywords: ['CASE', 'FALSE', 'NULL', 'TRUE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 'emp' }] }]
          },
          udfArgument: { name: 'nvl', position: 1 }
        }
      });
    });

    it('should suggest ALWAYS / BY DEFAULT for "CREATE TABLE t (id NUMBER GENERATED |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (id NUMBER GENERATED ',
        afterCursor: ')',
        containsKeywords: ['ALWAYS', 'BY DEFAULT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest column types for "CREATE TABLE t (|"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (',
        afterCursor: ')',
        containsKeywords: ['NUMBER', 'VARCHAR2', 'DATE', 'TIMESTAMP', 'CLOB'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest partitioning, tablespace and AS for "CREATE TABLE t (id NUMBER) |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (id NUMBER) ',
        afterCursor: '',
        containsKeywords: ['PARTITION BY', 'TABLESPACE', 'STORAGE', 'AS'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest RANGE / LIST / HASH for "CREATE TABLE t (id NUMBER) PARTITION BY |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (id NUMBER) PARTITION BY ',
        afterCursor: '',
        containsKeywords: ['RANGE', 'LIST', 'HASH'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest TEMPORARY for "CREATE GLOBAL |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE GLOBAL ',
        afterCursor: '',
        containsKeywords: ['TEMPORARY'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest SELECT for "CREATE TABLE t AS |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t AS ',
        afterCursor: '',
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest DDL keywords for "CREATE |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE ',
        afterCursor: '',
        containsKeywords: ['INDEX', 'OR REPLACE', 'SEQUENCE', 'SYNONYM', 'TABLE', 'VIEW'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest table for "CREATE INDEX idx ON |" and ASC / DESC after a column', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE INDEX idx ON ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true }
        }
      });
      assertAutoComplete({
        beforeCursor: 'CREATE INDEX idx ON t (a ',
        afterCursor: ')',
        containsKeywords: ['ASC', 'DESC'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest sequence options for "CREATE SEQUENCE s |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE SEQUENCE s ',
        afterCursor: '',
        containsKeywords: [
          'START WITH',
          'INCREMENT BY',
          'MINVALUE',
          'MAXVALUE',
          'CYCLE',
          'NOCYCLE',
          'CACHE',
          'NOCACHE',
          'ORDER',
          'NOORDER'
        ],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest tables for "CREATE SYNONYM syn FOR |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE SYNONYM syn FOR ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest keywords for "EXPLAIN PLAN FOR |"', () => {
      assertAutoComplete({
        beforeCursor: 'EXPLAIN PLAN FOR ',
        afterCursor: '',
        containsKeywords: ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'MERGE'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest tables for "GRANT SELECT ON |"', () => {
      assertAutoComplete({
        beforeCursor: 'GRANT SELECT ON ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest PUBLIC for "REVOKE SELECT ON t FROM |"', () => {
      assertAutoComplete({
        beforeCursor: 'REVOKE SELECT ON t FROM ',
        afterCursor: '',
        containsKeywords: ['PUBLIC'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest session parameters for "ALTER SESSION SET |"', () => {
      assertAutoComplete({
        beforeCursor: 'ALTER SESSION SET ',
        afterCursor: '',
        containsKeywords: ['CURRENT_SCHEMA', 'NLS_DATE_FORMAT', 'ISOLATION_LEVEL'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest CASCADE CONSTRAINTS / PURGE for "DROP TABLE t |"', () => {
      assertAutoComplete({
        beforeCursor: 'DROP TABLE t ',
        afterCursor: '',
        containsKeywords: ['CASCADE CONSTRAINTS', 'PURGE'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest DDL and DML keywords for "|"', () => {
      assertAutoComplete({
        beforeCursor: '',
        afterCursor: '',
        containsKeywords: [
          'ALTER',
          'COMMENT',
          'CREATE',
          'DELETE',
          'DROP',
          'EXPLAIN',
          'GRANT',
          'INSERT',
          'MERGE',
          'REVOKE',
          'SELECT',
          'TRUNCATE',
          'UPDATE',
          'WITH'
        ],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest tables for "INSERT ALL INTO |"', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT ALL INTO ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest tables for "INSERT FIRST WHEN x > 1 THEN INTO |"', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT FIRST WHEN x > 1 THEN INTO ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest columns for "SELECT SUM(x) KEEP (DENSE_RANK FIRST ORDER BY |)"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT SUM(x) KEEP (DENSE_RANK FIRST ORDER BY ',
        afterCursor: ') FROM t',
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest ORDER BY for "SELECT SUM(x) KEEP (DENSE_RANK FIRST |)"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT SUM(x) KEEP (DENSE_RANK FIRST ',
        afterCursor: ') FROM t',
        containsKeywords: ['ORDER BY'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest the window frame forms for "SELECT SUM(x) OVER (ORDER BY z ROWS |)"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT SUM(x) OVER (ORDER BY z ROWS ',
        afterCursor: ') FROM t',
        containsKeywords: ['BETWEEN', 'UNBOUNDED PRECEDING', 'CURRENT ROW'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest PRECEDING for "SELECT SUM(x) OVER (ORDER BY z ROWS UNBOUNDED |)"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT SUM(x) OVER (ORDER BY z ROWS UNBOUNDED ',
        afterCursor: ') FROM t',
        containsKeywords: ['PRECEDING'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest the window frame forms for "SELECT SUM(x) OVER (ORDER BY z |) FROM t"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT SUM(x) OVER (ORDER BY z ',
        afterCursor: ') FROM t',
        containsKeywords: ['RANGE BETWEEN', 'ROWS BETWEEN', 'ROWS UNBOUNDED PRECEDING'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest NULLS FIRST / NULLS LAST for "SELECT * FROM t ORDER BY x |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t ORDER BY x ',
        afterCursor: '',
        containsKeywords: ['ASC', 'DESC', 'NULLS FIRST', 'NULLS LAST'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest NULLS FIRST / NULLS LAST for "SELECT * FROM t ORDER BY x ASC |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t ORDER BY x ASC ',
        afterCursor: '',
        containsKeywords: ['NULLS FIRST', 'NULLS LAST'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest FIRST / LAST for "SELECT * FROM t ORDER BY x NULLS |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t ORDER BY x NULLS ',
        afterCursor: '',
        containsKeywords: ['FIRST', 'LAST'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest SETS for "SELECT x FROM t GROUP BY GROUPING |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT x FROM t GROUP BY GROUPING ',
        afterCursor: '',
        containsKeywords: ['SETS'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest "(" for "SELECT x FROM t GROUP BY GROUPING SETS |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT x FROM t GROUP BY GROUPING SETS ',
        afterCursor: '',
        containsKeywords: ['('],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest CONNECT BY for "SELECT * FROM t START WITH id = 1 |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t START WITH id = 1 ',
        afterCursor: '',
        containsKeywords: ['CONNECT BY', 'ORDER BY', 'FETCH'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest columns and functions for "SELECT * FROM t START WITH id = 1 CONNECT BY |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t START WITH id = 1 CONNECT BY ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'where',
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest columns and functions for "INSERT INTO t (a) VALUES (1) RETURNING |"', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT INTO t (a) VALUES (1) RETURNING ',
        afterCursor: '',
        containsKeywords: ['CASE', 'NULL', 'EXISTS'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest columns for "MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.| = s.a"', () => {
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.',
        afterCursor: ' = s.a',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest values, columns and functions for "MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET a = |"', () => {
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET a = ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestValues: {},
          suggestFunctions: {},
          suggestKeywords: ['CASE', 'FALSE', 'NULL', 'TRUE', 'EXISTS', 'NOT'],
          suggestIdentifiers: [{ name: 't.', type: 'table' }, { name: 's.', type: 'table' }],
          suggestColumns: {
            types: ['COLREF'],
            tables: [{ identifierChain: [{ name: 't' }] }, { identifierChain: [{ name: 's' }] }]
          }
        }
      });
    });

    it('should suggest columns for "CREATE TABLE t (id NUMBER) PARTITION BY RANGE (|)"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (id NUMBER) PARTITION BY RANGE (',
        afterCursor: ')',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest PARTITION for "CREATE TABLE t (id NUMBER) PARTITION BY RANGE (id) (|"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (id NUMBER) PARTITION BY RANGE (id) (',
        afterCursor: ')',
        containsKeywords: ['PARTITION'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest IDENTITY for "CREATE TABLE t (id NUMBER GENERATED ALWAYS AS |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (id NUMBER GENERATED ALWAYS AS ',
        afterCursor: ')',
        containsKeywords: ['IDENTITY'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest columns for "CREATE INDEX idx ON t (|)"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE INDEX idx ON t (',
        afterCursor: ')',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest columns for "CREATE INDEX idx ON t (a, |)"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE INDEX idx ON t (a, ',
        afterCursor: ')',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest WITH for "CREATE SEQUENCE s START |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE SEQUENCE s START ',
        afterCursor: '',
        containsKeywords: ['WITH'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest BY for "CREATE SEQUENCE s INCREMENT |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE SEQUENCE s INCREMENT ',
        afterCursor: '',
        containsKeywords: ['BY'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest INDEX for "CREATE UNIQUE |" and SYNONYM for "CREATE PUBLIC |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE UNIQUE ',
        afterCursor: '',
        containsKeywords: ['INDEX'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'CREATE PUBLIC ',
        afterCursor: '',
        containsKeywords: ['SYNONYM'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest columns for "COMMENT ON COLUMN t.|"', () => {
      assertAutoComplete({
        beforeCursor: 'COMMENT ON COLUMN t.',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest columns for "SELECT * FROM (SELECT dept, job, sal FROM emp) PIVOT (SUM(sal) FOR | IN (\'CLERK\'))"', () => {
      assertAutoComplete({
        beforeCursor: "SELECT * FROM (SELECT dept, job, sal FROM emp) PIVOT (SUM(sal) FOR ",
        afterCursor: " IN ('CLERK'))",
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 'emp' }] }]
          }
        }
      });
    });

    it('should suggest columns for "SELECT * FROM sales UNPIVOT (| FOR month IN (jan, feb))"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM sales UNPIVOT (',
        afterCursor: ' FOR month IN (jan, feb))',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 'sales' }] }]
          }
        }
      });
    });

    it('should suggest LOCKED for "SELECT * FROM t FOR UPDATE SKIP |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t FOR UPDATE SKIP ',
        afterCursor: '',
        containsKeywords: ['LOCKED'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest CONSTRAINTS for "DROP TABLE t CASCADE |"', () => {
      assertAutoComplete({
        beforeCursor: 'DROP TABLE t CASCADE ',
        afterCursor: '',
        containsKeywords: ['CONSTRAINTS'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest PROCEDURE / FUNCTION / PACKAGE / TRIGGER / TYPE for "CREATE OR REPLACE |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE OR REPLACE ',
        afterCursor: '',
        containsKeywords: ['PROCEDURE', 'FUNCTION', 'PACKAGE', 'TRIGGER', 'TYPE', 'VIEW', 'SYNONYM'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    // Oracle has no WITH RECURSIVE, only a CTE name can follow WITH.
    it('should suggest nothing for "WITH |"', () => {
      assertAutoComplete({
        beforeCursor: 'WITH ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false
        }
      });
    });
  });

  describe('Locations', () => {
    // prettier-ignore-start
    it('should report locations for quoted column aliases and (+) columns in "SELECT e.ename AS "Employee Name", d.dname FROM emp e, dept d WHERE e.deptno = d.deptno(+) ORDER BY e.ename;"', () => {
      assertLocations({
        beforeCursor: 'SELECT e.ename AS "Employee Name", d.dname FROM emp e, dept d WHERE e.deptno = d.deptno(+) ORDER BY e.ename;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 108 } },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 8, last_column: 43 } },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 8, last_column: 9 }, identifierChain: [{ name: 'emp' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 10, last_column: 15 }, identifierChain: [{ name: 'ename' }], qualified: true, tables: [{ identifierChain: [{ name: 'emp' }], alias: 'e' }] },
          { type: 'alias', source: 'column', alias: 'Employee Name', location: { first_line: 1, last_line: 1, first_column: 19, last_column: 34 }, parentLocation: { first_line: 1, last_line: 1, first_column: 8, last_column: 15 } },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 36, last_column: 37 }, identifierChain: [{ name: 'dept' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 38, last_column: 43 }, identifierChain: [{ name: 'dname' }], qualified: true, tables: [{ identifierChain: [{ name: 'dept' }], alias: 'd' }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 49, last_column: 52 }, identifierChain: [{ name: 'emp' }] },
          { type: 'alias', source: 'table', alias: 'e', location: { first_line: 1, last_line: 1, first_column: 53, last_column: 54 }, identifierChain: [{ name: 'emp' }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 56, last_column: 60 }, identifierChain: [{ name: 'dept' }] },
          { type: 'alias', source: 'table', alias: 'd', location: { first_line: 1, last_line: 1, first_column: 61, last_column: 62 }, identifierChain: [{ name: 'dept' }] },
          { type: 'whereClause', missing: false, location: { first_line: 1, last_line: 1, first_column: 63, last_column: 91 } },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 69, last_column: 70 }, identifierChain: [{ name: 'emp' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 71, last_column: 77 }, identifierChain: [{ name: 'deptno' }], qualified: true, tables: [{ identifierChain: [{ name: 'emp' }], alias: 'e' }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 80, last_column: 81 }, identifierChain: [{ name: 'dept' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 82, last_column: 88 }, identifierChain: [{ name: 'deptno' }], qualified: true, tables: [{ identifierChain: [{ name: 'dept' }], alias: 'd' }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 101, last_column: 102 }, identifierChain: [{ name: 'emp' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 103, last_column: 108 }, identifierChain: [{ name: 'ename' }], qualified: true, tables: [{ identifierChain: [{ name: 'emp' }], alias: 'e' }] },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 108, last_column: 108 } }
        ]
      });
    });

    it('should report locations for "SELECT * FROM "My Schema"."My Table" t WHERE t."My Col" = 1;"', () => {
      assertLocations({
        beforeCursor: 'SELECT * FROM "My Schema"."My Table" t WHERE t."My Col" = 1;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 60 } },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 8, last_column: 9 } },
          { type: 'asterisk', location: { first_line: 1, last_line: 1, first_column: 8, last_column: 9 }, tables: [{ alias: 't', identifierChain: [{ name: 'My Schema' }, { name: 'My Table' }] }] },
          { type: 'database', location: { first_line: 1, last_line: 1, first_column: 15, last_column: 26 }, identifierChain: [{ name: 'My Schema' }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 27, last_column: 37 }, identifierChain: [{ name: 'My Schema' }, { name: 'My Table' }] },
          { type: 'alias', source: 'table', alias: 't', location: { first_line: 1, last_line: 1, first_column: 38, last_column: 39 }, identifierChain: [{ name: 'My Schema' }, { name: 'My Table' }] },
          { type: 'whereClause', missing: false, location: { first_line: 1, last_line: 1, first_column: 40, last_column: 60 } },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 46, last_column: 47 }, identifierChain: [{ name: 'My Schema' }, { name: 'My Table' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 48, last_column: 56 }, identifierChain: [{ name: 'My Col' }], qualified: true, tables: [{ identifierChain: [{ name: 'My Schema' }, { name: 'My Table' }], alias: 't' }] },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 60, last_column: 60 } }
        ]
      });
    });

    it('should report locations for "SELECT ROWNUM, LEVEL FROM dual CONNECT BY LEVEL <= 3;"', () => {
      assertLocations({
        beforeCursor: 'SELECT ROWNUM, LEVEL FROM dual CONNECT BY LEVEL <= 3;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 53 } },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 8, last_column: 21 } },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 8, last_column: 14 }, identifierChain: [{ name: 'ROWNUM' }], qualified: false, tables: [{ identifierChain: [{ name: 'dual' }] }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 16, last_column: 21 }, identifierChain: [{ name: 'LEVEL' }], qualified: false, tables: [{ identifierChain: [{ name: 'dual' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 27, last_column: 31 }, identifierChain: [{ name: 'dual' }] },
          { type: 'whereClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 31, last_column: 31 } },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 43, last_column: 48 }, identifierChain: [{ name: 'LEVEL' }], qualified: false, tables: [{ identifierChain: [{ name: 'dual' }] }] },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 53, last_column: 53 } }
        ]
      });
    });

    it('should report locations for "SELECT ename FROM emp WHERE deptno = 10 FOR UPDATE OF emp.ename NOWAIT;"', () => {
      assertLocations({
        beforeCursor: 'SELECT ename FROM emp WHERE deptno = 10 FOR UPDATE OF emp.ename NOWAIT;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 71 } },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 8, last_column: 13 } },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 8, last_column: 13 }, identifierChain: [{ name: 'ename' }], qualified: false, tables: [{ identifierChain: [{ name: 'emp' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 19, last_column: 22 }, identifierChain: [{ name: 'emp' }] },
          { type: 'whereClause', missing: false, location: { first_line: 1, last_line: 1, first_column: 23, last_column: 40 } },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 29, last_column: 35 }, identifierChain: [{ name: 'deptno' }], qualified: false, tables: [{ identifierChain: [{ name: 'emp' }] }] },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 40, last_column: 40 } },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 55, last_column: 58 }, identifierChain: [{ name: 'emp' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 59, last_column: 64 }, identifierChain: [{ name: 'ename' }], qualified: true, tables: [{ identifierChain: [{ name: 'emp' }] }] }
        ]
      });
    });

    it('should report locations for "UPDATE t SET a = 1 WHERE id = 2 RETURNING a INTO :a;"', () => {
      assertLocations({
        beforeCursor: 'UPDATE t SET a = 1 WHERE id = 2 RETURNING a INTO :a;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 52 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'UPDATE' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 8, last_column: 9 }, identifierChain: [{ name: 't' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 14, last_column: 15 }, identifierChain: [{ name: 'a' }], qualified: false, tables: [{ identifierChain: [{ name: 't' }] }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 26, last_column: 28 }, identifierChain: [{ name: 'id' }], qualified: false, tables: [{ identifierChain: [{ name: 't' }] }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 43, last_column: 44 }, identifierChain: [{ name: 'a' }], qualified: false, tables: [{ identifierChain: [{ name: 't' }] }] }
        ]
      });
    });

    it('should report locations for "MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a WHEN NOT MATCHED THEN INSERT (id, a) VALUES (s.id, s.a);"', () => {
      assertLocations({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a WHEN NOT MATCHED THEN INSERT (id, a) VALUES (s.id, s.a);',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 133 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 6 }, identifier: 'MERGE' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 12, last_column: 13 }, identifierChain: [{ name: 't' }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 20, last_column: 21 }, identifierChain: [{ name: 's' }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 26, last_column: 27 }, identifierChain: [{ name: 't' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 28, last_column: 30 }, identifierChain: [{ name: 'id' }], qualified: true, tables: [{ identifierChain: [{ name: 't' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 33, last_column: 34 }, identifierChain: [{ name: 's' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 35, last_column: 37 }, identifierChain: [{ name: 'id' }], qualified: true, tables: [{ identifierChain: [{ name: 's' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 68, last_column: 69 }, identifierChain: [{ name: 't' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 70, last_column: 71 }, identifierChain: [{ name: 'a' }], qualified: true, tables: [{ identifierChain: [{ name: 't' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 74, last_column: 75 }, identifierChain: [{ name: 's' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 76, last_column: 77 }, identifierChain: [{ name: 'a' }], qualified: true, tables: [{ identifierChain: [{ name: 's' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 123, last_column: 124 }, identifierChain: [{ name: 's' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 125, last_column: 127 }, identifierChain: [{ name: 'id' }], qualified: true, tables: [{ identifierChain: [{ name: 's' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 129, last_column: 130 }, identifierChain: [{ name: 's' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 131, last_column: 132 }, identifierChain: [{ name: 'a' }], qualified: true, tables: [{ identifierChain: [{ name: 's' }] }] }
        ]
      });
    });

    it('should report locations for "WITH t (n) AS (SELECT 1 FROM dual UNION ALL SELECT n + 1 FROM t WHERE n < 10) SELECT n FROM t;"', () => {
      assertLocations({
        beforeCursor: 'WITH t (n) AS (SELECT 1 FROM dual UNION ALL SELECT n + 1 FROM t WHERE n < 10) SELECT n FROM t;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 94 } },
          { type: 'alias', source: 'cte', alias: 't', location: { first_line: 1, last_line: 1, first_column: 6, last_column: 7 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 16, last_column: 22 }, identifier: 'SELECT' },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 23, last_column: 24 }, subquery: true },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 30, last_column: 34 }, identifierChain: [{ name: 'dual' }] },
          { type: 'whereClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 34, last_column: 34 }, subquery: true },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 34, last_column: 34 }, subquery: true },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 45, last_column: 51 }, identifier: 'SELECT' },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 52, last_column: 57 }, subquery: true },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 52, last_column: 53 }, identifierChain: [{ name: 'n' }], qualified: false, tables: [{ identifierChain: [{ name: 't' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 63, last_column: 64 }, identifierChain: [{ name: 't' }] },
          { type: 'whereClause', missing: false, location: { first_line: 1, last_line: 1, first_column: 65, last_column: 77 }, subquery: true },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 71, last_column: 72 }, identifierChain: [{ name: 'n' }], qualified: false, tables: [{ identifierChain: [{ name: 't' }] }] },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 77, last_column: 77 }, subquery: true },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 79, last_column: 85 }, identifier: 'SELECT' },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 86, last_column: 87 } },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 86, last_column: 87 }, identifierChain: [{ name: 'n' }], qualified: false, tables: [{ identifierChain: [{ name: 't' }] }] },
          { type: 'alias', location: { first_line: 1, last_line: 1, first_column: 93, last_column: 94 }, target: 'cte', alias: 't' },
          { type: 'whereClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 94, last_column: 94 } },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 94, last_column: 94 } }
        ]
      });
    });

    it('should report definitions for "CREATE TABLE t (a NUMBER, b VARCHAR2(10));"', () => {
      assertLocations({
        beforeCursor: 'CREATE TABLE t (a NUMBER, b VARCHAR2(10));',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 42 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'CREATE TABLE' }
        ],
        expectedDefinitions: [
          {
            type: 'table',
            location: { first_line: 1, last_line: 1, first_column: 14, last_column: 15 },
            identifierChain: [{ name: 't' }],
            columns: [
              { identifierChain: [{ name: 'a' }], type: 'NUMBER', location: { first_line: 1, last_line: 1, first_column: 17, last_column: 18 } },
              { identifierChain: [{ name: 'b' }], type: 'VARCHAR2', location: { first_line: 1, last_line: 1, first_column: 27, last_column: 28 } }
            ]
          }
        ]
      });
    });

    it('should report statement types for CREATE SYNONYM / DROP TABLE / ALTER SESSION / CREATE INDEX', () => {
      assertLocations({
        beforeCursor: 'CREATE SYNONYM syn FOR db.t;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 28 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'CREATE SYNONYM' },
          { type: 'database', location: { first_line: 1, last_line: 1, first_column: 24, last_column: 26 }, identifierChain: [{ name: 'db' }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 27, last_column: 28 }, identifierChain: [{ name: 'db' }, { name: 't' }] }
        ]
      });
      assertLocations({
        beforeCursor: 'DROP TABLE t PURGE;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 19 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 5 }, identifier: 'DROP TABLE' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 12, last_column: 13 }, identifierChain: [{ name: 't' }] }
        ]
      });
      assertLocations({
        beforeCursor: "ALTER SESSION SET NLS_DATE_FORMAT = 'YYYY-MM-DD';",
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 49 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 6 }, identifier: 'ALTER SESSION' }
        ]
      });
      assertLocations({
        beforeCursor: 'CREATE UNIQUE INDEX idx ON t (a);',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 33 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'CREATE INDEX' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 28, last_column: 29 }, identifierChain: [{ name: 't' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 31, last_column: 32 }, identifierChain: [{ name: 'a' }], qualified: false, tables: [{ identifierChain: [{ name: 't' }] }] }
        ]
      });
    });

    it('should report locations for "SELECT * FROM sales UNPIVOT (amount FOR month IN (jan, feb));"', () => {
      assertLocations({
        beforeCursor: 'SELECT * FROM sales UNPIVOT (amount FOR month IN (jan, feb));',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 61 } },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 8, last_column: 9 } },
          { type: 'asterisk', location: { first_line: 1, last_line: 1, first_column: 8, last_column: 9 }, tables: [{ identifierChain: [{ name: 'sales' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 15, last_column: 20 }, identifierChain: [{ name: 'sales' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 30, last_column: 36 }, identifierChain: [{ name: 'amount' }], qualified: false, tables: [{ identifierChain: [{ name: 'sales' }] }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 41, last_column: 46 }, identifierChain: [{ name: 'month' }], qualified: false, tables: [{ identifierChain: [{ name: 'sales' }] }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 51, last_column: 54 }, identifierChain: [{ name: 'jan' }], qualified: false, tables: [{ identifierChain: [{ name: 'sales' }] }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 56, last_column: 59 }, identifierChain: [{ name: 'feb' }], qualified: false, tables: [{ identifierChain: [{ name: 'sales' }] }] },
          { type: 'whereClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 61, last_column: 61 } },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 61, last_column: 61 } }
        ]
      });
    });

    it('should report CREATE TABLE for "CREATE GLOBAL TEMPORARY TABLE t (a NUMBER);"', () => {
      assertLocations({
        beforeCursor: 'CREATE GLOBAL TEMPORARY TABLE t (a NUMBER);',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 43 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'CREATE TABLE' }
        ]
      });
    });

    it('should report CREATE VIEW for "CREATE OR REPLACE VIEW v AS SELECT * FROM t;"', () => {
      assertLocations({
        beforeCursor: 'CREATE OR REPLACE VIEW v AS SELECT * FROM t;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 44 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'CREATE VIEW' },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 29, last_column: 35 }, identifier: 'SELECT' },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 36, last_column: 37 } },
          { type: 'asterisk', location: { first_line: 1, last_line: 1, first_column: 36, last_column: 37 }, tables: [{ identifierChain: [{ name: 't' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 43, last_column: 44 }, identifierChain: [{ name: 't' }] },
          { type: 'whereClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 44, last_column: 44 } },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 44, last_column: 44 } }
        ]
      });
    });

    it('should report CREATE SYNONYM for "CREATE OR REPLACE SYNONYM syn FOR t;" and "CREATE PUBLIC SYNONYM syn FOR t;"', () => {
      assertLocations({
        beforeCursor: 'CREATE OR REPLACE SYNONYM syn FOR t;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 36 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'CREATE SYNONYM' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 35, last_column: 36 }, identifierChain: [{ name: 't' }] }
        ]
      });
      assertLocations({
        beforeCursor: 'CREATE PUBLIC SYNONYM syn FOR t;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 32 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'CREATE SYNONYM' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 31, last_column: 32 }, identifierChain: [{ name: 't' }] }
        ]
      });
    });

    it('should not report a SELECT statement type for "GRANT SELECT ON t TO u;"', () => {
      assertLocations({
        beforeCursor: 'GRANT SELECT ON t TO u;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 23 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 6 }, identifier: 'GRANT' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 17, last_column: 18 }, identifierChain: [{ name: 't' }] }
        ]
      });
    });

    it('should report column locations for "CREATE INDEX idx ON t (a, b);"', () => {
      assertLocations({
        beforeCursor: 'CREATE INDEX idx ON t (a, b);',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 29 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'CREATE INDEX' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 21, last_column: 22 }, identifierChain: [{ name: 't' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 24, last_column: 25 }, identifierChain: [{ name: 'a' }], qualified: false, tables: [{ identifierChain: [{ name: 't' }] }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 27, last_column: 28 }, identifierChain: [{ name: 'b' }], qualified: false, tables: [{ identifierChain: [{ name: 't' }] }] }
        ]
      });
    });

    it('should report the column location for "COMMENT ON COLUMN t.c IS \'x\';"', () => {
      assertLocations({
        beforeCursor: "COMMENT ON COLUMN t.c IS 'x';",
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 29 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 8 }, identifier: 'COMMENT' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 19, last_column: 20 }, identifierChain: [{ name: 't' }] },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 21, last_column: 22 }, identifierChain: [{ name: 'c' }], qualified: true, tables: [{ identifierChain: [{ name: 't' }] }] }
        ]
      });
    });

    it('should only resolve the subquery columns of "INSERT ALL INTO t1 (a) VALUES (1) INTO t2 (a) VALUES (2) SELECT a FROM s;" against s', () => {
      assertLocations({
        beforeCursor: 'INSERT ALL INTO t1 (a) VALUES (1) INTO t2 (a) VALUES (2) SELECT a FROM s;',
        expectedLocations: [
          { type: 'statement', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 73 } },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 1, last_column: 7 }, identifier: 'INSERT' },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 17, last_column: 19 }, identifierChain: [{ name: 't1' }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 40, last_column: 42 }, identifierChain: [{ name: 't2' }] },
          { type: 'statementType', location: { first_line: 1, last_line: 1, first_column: 58, last_column: 64 }, identifier: 'SELECT' },
          { type: 'selectList', missing: false, location: { first_line: 1, last_line: 1, first_column: 65, last_column: 66 } },
          { type: 'column', location: { first_line: 1, last_line: 1, first_column: 65, last_column: 66 }, identifierChain: [{ name: 'a' }], qualified: false, tables: [{ identifierChain: [{ name: 's' }] }] },
          { type: 'table', location: { first_line: 1, last_line: 1, first_column: 72, last_column: 73 }, identifierChain: [{ name: 's' }] },
          { type: 'whereClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 73, last_column: 73 } },
          { type: 'limitClause', missing: true, location: { first_line: 1, last_line: 1, first_column: 73, last_column: 73 } }
        ]
      });
    });

    it('should suggest columns for "SELECT "My Col|" FROM "My Table""', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT "My Col',
        afterCursor: '" FROM "My Table"',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 'My Table' }] }]
          }
        }
      });
    });
    // prettier-ignore-end
  });
});
