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

describe('oracleAutocompleteParser.js Oracle SQL', () => {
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

  const assertValidStatement = sql => {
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

  describe('Oracle SELECT features', () => {
    it('should handle DUAL, string literals, concatenation, q-quotes, N-strings, bind and substitution variables', () => {
      assertValidStatement('SELECT * FROM dual;');
      assertValidStatement("SELECT 'a' || 'b' FROM dual;");
      assertValidStatement("SELECT q'[a''b]' FROM dual;");
      assertValidStatement("SELECT N'abc' FROM dual;");
      assertValidStatement('SELECT :name, :1 FROM dual;');
      assertValidStatement('SELECT &name FROM dual;');
    });

    it('should handle Oracle outer join (+)', () => {
      assertValidStatement('SELECT * FROM a, b WHERE a.id = b.id(+);');
      assertValidStatement('SELECT * FROM t WHERE a = b(+);');
    });

    it('should handle hierarchical queries', () => {
      assertValidStatement(
        'SELECT * FROM t START WITH id = 1 CONNECT BY PRIOR id = parent_id ORDER SIBLINGS BY id;'
      );
      assertValidStatement('SELECT LEVEL, ROWNUM FROM dual CONNECT BY LEVEL <= 10;');
      assertValidStatement(
        "SELECT SYS_CONNECT_BY_PATH(name, '/'), CONNECT_BY_ROOT id FROM t START WITH parent_id IS NULL CONNECT BY NOCYCLE PRIOR id = parent_id;"
      );
    });

    it('should support SAMPLE and VERSIONS as identifiers and clauses', () => {
      assertValidStatement('SELECT * FROM sample;');
      assertValidStatement('SELECT * FROM t versions;');
      assertValidStatement('SELECT * FROM dept sample;');
      assertValidStatement('SELECT * FROM t SAMPLE (10);');
      assertValidStatement('SELECT * FROM t VERSIONS BETWEEN TIMESTAMP MINVALUE AND MAXVALUE;');
    });

    it('should classify ALTER objects and suggest the expected keywords', () => {
      const parse = (beforeCursor, afterCursor = '') =>
        oracleAutocompleteParser.parseSql(beforeCursor, afterCursor, false);
      const alterType = parse('ALTER PROCEDURE p COMPILE;').locations.find(
        location => location.type === 'statementType'
      );
      expect(alterType.identifier).toEqual('ALTER PROCEDURE');
      expect(
        (parse('SELECT * FROM t CONNECT BY ').suggestKeywords || []).map(keyword => keyword.value)
      ).toEqual(expect.arrayContaining(['NOCYCLE', 'CASE']));
      expect(
        (parse('SELECT * FROM t WHERE x = ANY ').suggestKeywords || []).map(
          keyword => keyword.value
        )
      ).toContain('SELECT');
      expect(
        (parse('COMMENT ON TABLE t IS ').suggestKeywords || []).map(keyword => keyword.value)
      ).not.toContain('NULL');
      expect(parse('ALTER INDEX ').suggestDatabases).toEqual({ appendDot: true });
    });

    it('should handle row limiting and FOR UPDATE clauses', () => {
      assertValidStatement('SELECT * FROM t FETCH FIRST 10 ROWS ONLY;');
      assertValidStatement('SELECT * FROM t OFFSET 5 ROWS FETCH NEXT 10 ROWS ONLY;');
      assertValidStatement('SELECT * FROM t FOR UPDATE OF t.id NOWAIT;');
      assertValidStatement('SELECT * FROM t FOR UPDATE WAIT 5;');
      assertValidStatement('SELECT * FROM t FOR UPDATE SKIP LOCKED;');
      assertValidStatement('SELECT * FROM t WHERE x = 1 FETCH FIRST 5 ROWS ONLY FOR UPDATE WAIT 3;');
    });

    it('should handle analytic, KEEP, WITHIN GROUP and aggregate functions', () => {
      assertValidStatement(
        'SELECT SUM(x) OVER (PARTITION BY y ORDER BY z ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) FROM t;'
      );
      assertValidStatement('SELECT SUM(x) KEEP (DENSE_RANK FIRST ORDER BY y) FROM t;');
      assertValidStatement("SELECT LISTAGG(name, ',') WITHIN GROUP (ORDER BY name) FROM t;");
    });

    it('should handle set operators, ANY/ALL, PIVOT/UNPIVOT and recursive WITH', () => {
      assertValidStatement(
        'SELECT * FROM a UNION ALL SELECT * FROM b MINUS SELECT * FROM c INTERSECT SELECT * FROM d;'
      );
      assertValidStatement('SELECT * FROM t WHERE x = ANY (SELECT y FROM s);');
      assertValidStatement('SELECT * FROM t WHERE x > ALL (SELECT y FROM s);');
      assertValidStatement(
        "SELECT * FROM sales PIVOT (SUM(amount) FOR month IN ('JAN', 'FEB'));"
      );
      assertValidStatement('SELECT * FROM sales UNPIVOT (amount FOR month IN (jan, feb));');
      assertValidStatement(
        'WITH t (n) AS (SELECT 1 FROM dual UNION ALL SELECT n + 1 FROM t WHERE n < 10) SELECT * FROM t;'
      );
      assertValidStatement(
        'WITH a AS (SELECT 1 FROM dual), b AS (SELECT 2 FROM dual) SELECT * FROM a, b;'
      );
    });

    it('should handle CASE, DECODE and EXISTS', () => {
      assertValidStatement(
        "SELECT CASE WHEN a > 0 THEN 'pos' ELSE 'neg' END, DECODE(a, 1, 'one', 'other') FROM t;"
      );
      assertValidStatement(
        'SELECT * FROM t WHERE EXISTS (SELECT 1 FROM s WHERE s.id = t.id);'
      );
    });
  });

  describe('Oracle DML', () => {
    it('should handle INSERT variants', () => {
      assertValidStatement("INSERT INTO t (a, b) VALUES (1, 'x');");
      assertValidStatement('INSERT INTO t SELECT * FROM s;');
      assertValidStatement(
        'INSERT ALL INTO t1 (a) VALUES (1) INTO t2 (a) VALUES (2) SELECT * FROM dual;'
      );
      assertValidStatement(
        'INSERT FIRST WHEN x > 1 THEN INTO t1 (a) VALUES (1) ELSE INTO t2 (a) VALUES (2) SELECT * FROM dual;'
      );
      assertValidStatement('INSERT INTO t (a) VALUES (1) RETURNING a INTO :a;');
      assertValidStatement('INSERT INTO t VALUES (1) RETURNING id INTO :id;');
    });

    it('should handle UPDATE with subqueries and RETURNING', () => {
      assertValidStatement(
        'UPDATE t SET a = 1, b = (SELECT c FROM s WHERE s.id = t.id) WHERE id = 2 RETURNING a INTO :a;'
      );
      assertValidStatement('UPDATE t SET (a, b) = (SELECT c, d FROM s WHERE s.id = t.id);');
      assertValidStatement('UPDATE t SET a = (SELECT b FROM s) WHERE id = 1;');
    });

    it('should handle DELETE with subqueries and RETURNING', () => {
      assertValidStatement(
        'DELETE FROM t WHERE id IN (SELECT id FROM s) RETURNING id INTO :id;'
      );
      assertValidStatement('DELETE t WHERE id = 1;');
    });

    it('should handle MERGE', () => {
      assertValidStatement(
        'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a WHEN NOT MATCHED THEN INSERT (id, a) VALUES (s.id, s.a);'
      );
      assertValidStatement(
        'MERGE INTO t USING s ON (t.id = s.id) WHEN MATCHED THEN UPDATE SET t.a = s.a WHERE s.a > 0 DELETE WHERE t.a = 0 WHEN NOT MATCHED THEN INSERT (id, a) VALUES (s.id, s.a) WHERE s.a > 0;'
      );
    });
  });

  describe('Oracle DDL and other statements', () => {
    it('should handle CREATE TABLE with Oracle types, constraints and identity', () => {
      assertValidStatement(
        "CREATE TABLE t (id NUMBER(10) PRIMARY KEY, name VARCHAR2(100) NOT NULL, created DATE DEFAULT SYSDATE, status VARCHAR2(10) CHECK (status IN ('A', 'B')), CONSTRAINT uk_name UNIQUE (name));"
      );
      assertValidStatement(
        'CREATE TABLE t (id NUMBER GENERATED ALWAYS AS IDENTITY, name VARCHAR2(50), CONSTRAINT fk FOREIGN KEY (id) REFERENCES p (id) ON DELETE CASCADE);'
      );
      assertValidStatement(
        'CREATE TABLE t (id NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY START WITH 1 INCREMENT BY 1);'
      );
    });

    it('should handle GLOBAL TEMPORARY TABLE, partitioning, table properties and CTAS', () => {
      assertValidStatement(
        'CREATE GLOBAL TEMPORARY TABLE t (id NUMBER) ON COMMIT PRESERVE ROWS;'
      );
      assertValidStatement(
        "CREATE TABLE t (id NUMBER, dt DATE) PARTITION BY RANGE (dt) (PARTITION p1 VALUES LESS THAN (DATE '2020-01-01'), PARTITION p2 VALUES LESS THAN (MAXVALUE)) TABLESPACE users STORAGE (INITIAL 1M NEXT 1M);"
      );
      assertValidStatement(
        "CREATE TABLE t (id NUMBER, status VARCHAR2(1)) PARTITION BY LIST (status) (PARTITION p1 VALUES ('A', 'B'), PARTITION p2 VALUES (DEFAULT));"
      );
      assertValidStatement('CREATE TABLE t (id NUMBER) PARTITION BY HASH (id) PARTITIONS 4;');
      assertValidStatement('CREATE TABLE t AS SELECT * FROM s;');
    });

    it('should handle ALTER TABLE operations and ALTER SESSION', () => {
      assertValidStatement('ALTER TABLE t ADD (c1 NUMBER, c2 VARCHAR2(10));');
      assertValidStatement('ALTER TABLE t ADD CONSTRAINT pk PRIMARY KEY (id);');
      assertValidStatement('ALTER TABLE t MODIFY (c1 VARCHAR2(20));');
      assertValidStatement('ALTER TABLE t DROP COLUMN c1;');
      assertValidStatement('ALTER TABLE t RENAME COLUMN a TO b;');
      assertValidStatement('ALTER TABLE t RENAME TO t2;');
      assertValidStatement('ALTER TABLE t ENABLE CONSTRAINT pk;');
      assertValidStatement('ALTER TABLE t DISABLE CONSTRAINT pk CASCADE;');
      assertValidStatement('ALTER TABLE t SET UNUSED COLUMN c1;');
      assertValidStatement("ALTER SESSION SET NLS_DATE_FORMAT = 'YYYY-MM-DD';");
      assertValidStatement('ALTER SESSION SET CURRENT_SCHEMA = scott;');
      assertValidStatement('ALTER SESSION SET ISOLATION_LEVEL SERIALIZABLE;');
    });

    it('should handle DROP and TRUNCATE', () => {
      assertValidStatement('DROP TABLE t CASCADE CONSTRAINTS PURGE;');
      assertValidStatement('DROP VIEW v;');
      assertValidStatement('DROP INDEX idx;');
      assertValidStatement('DROP SEQUENCE s;');
      assertValidStatement('DROP SYNONYM syn;');
      assertValidStatement('TRUNCATE TABLE t DROP STORAGE;');
    });

    it('should handle views, indexes, sequences, synonyms, comments, explain and grants', () => {
      assertValidStatement(
        'CREATE OR REPLACE VIEW v (a, b) AS SELECT a, b FROM t WITH READ ONLY;'
      );
      assertValidStatement('CREATE UNIQUE INDEX idx ON t (a, b) TABLESPACE users;');
      assertValidStatement('CREATE BITMAP INDEX idx ON t (a);');
      assertValidStatement('CREATE SEQUENCE s START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;');
      assertValidStatement('CREATE OR REPLACE PUBLIC SYNONYM syn FOR db.t;');
      assertValidStatement('CREATE PUBLIC SYNONYM syn FOR t;');
      assertValidStatement("COMMENT ON TABLE t IS 'my table';");
      assertValidStatement("COMMENT ON COLUMN t.c IS 'my col';");
      assertValidStatement('EXPLAIN PLAN FOR SELECT * FROM t;');
      assertValidStatement(
        "EXPLAIN PLAN SET STATEMENT_ID = 'x' INTO plan_table FOR SELECT * FROM t;"
      );
      assertValidStatement('GRANT SELECT, INSERT ON t TO u;');
      assertValidStatement('GRANT SELECT ON t TO u WITH GRANT OPTION;');
      assertValidStatement('REVOKE SELECT ON t FROM u;');
      assertValidStatement('REVOKE SELECT ON t FROM u CASCADE CONSTRAINTS;');
    });
  });

  describe('Oracle completions', () => {
    it('should suggest FETCH, FOR UPDATE, START WITH and CONNECT BY keywords', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t FETCH FIRST 10 ROWS ',
        afterCursor: '',
        containsKeywords: ['ONLY', 'WITH TIES'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t FOR UPDATE ',
        afterCursor: '',
        containsKeywords: ['NOWAIT', 'OF', 'SKIP LOCKED', 'WAIT'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t START WITH ',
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
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t CONNECT BY ',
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

    it('should suggest DDL keywords for Oracle statements', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE ',
        afterCursor: '',
        containsKeywords: ['INDEX', 'OR REPLACE', 'SEQUENCE', 'SYNONYM', 'TABLE', 'VIEW'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'ALTER ',
        afterCursor: '',
        containsKeywords: ['INDEX', 'SEQUENCE', 'SESSION', 'TABLE', 'VIEW'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'ALTER TABLE t ',
        afterCursor: '',
        containsKeywords: ['ADD', 'DISABLE', 'DROP', 'ENABLE', 'MODIFY', 'RENAME', 'SET'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'DROP ',
        afterCursor: '',
        containsKeywords: ['INDEX', 'PUBLIC SYNONYM', 'SEQUENCE', 'SYNONYM', 'TABLE', 'VIEW'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'COMMENT ON ',
        afterCursor: '',
        containsKeywords: ['COLUMN', 'INDEX', 'SEQUENCE', 'SYNONYM', 'TABLE', 'VIEW'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'EXPLAIN PLAN ',
        afterCursor: '',
        containsKeywords: ['FOR', 'INTO', 'SET'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'GRANT ',
        afterCursor: '',
        containsKeywords: ['ALL', 'DELETE', 'INSERT', 'SELECT', 'UPDATE'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'REVOKE ',
        afterCursor: '',
        containsKeywords: ['ALL', 'DELETE', 'INSERT', 'SELECT', 'UPDATE'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest Oracle column types and constraints in CREATE TABLE', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (id ',
        afterCursor: '',
        containsKeywords: ['NUMBER', 'VARCHAR2', 'DATE', 'TIMESTAMP', 'CLOB'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (id NUMBER ',
        afterCursor: '',
        containsKeywords: ['PRIMARY KEY', 'UNIQUE', 'NOT NULL', 'DEFAULT', 'CHECK', 'GENERATED'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest INSERT targets and UPDATE/DELETE/MERGE columns', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT INTO t ',
        afterCursor: '',
        containsKeywords: ['VALUES', 'SELECT', 'WITH'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'UPDATE t SET ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
      assertAutoComplete({
        beforeCursor: 'DELETE FROM t WHERE ',
        afterCursor: '',
        containsKeywords: ['EXISTS', 'NOT EXISTS'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          },
          suggestFilters: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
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
  });
});
