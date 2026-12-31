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

import { assertPartials } from 'parse/sql/sharedParserTests';
import oracleAutocompleteParser from '../oracleAutocompleteParser';

describe('oracleAutocompleteParser.js', () => {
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

  describe('Basic SQL', () => {
    it('should suggest keywords for "|"', () => {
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

    it('should handle "SELECT * FROM dual;"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM dual;',
        afterCursor: '',
        noErrors: true,
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should handle "SELECT a, b FROM t WHERE a = 1 ORDER BY b;"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT a, b FROM t WHERE a = 1 ORDER BY b;',
        afterCursor: '',
        noErrors: true,
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should handle "INSERT INTO t (a, b) VALUES (1, \'x\');"', () => {
      assertAutoComplete({
        beforeCursor: "INSERT INTO t (a, b) VALUES (1, 'x');",
        afterCursor: '',
        noErrors: true,
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should handle "UPDATE t SET a = 1 WHERE id = 2;"', () => {
      assertAutoComplete({
        beforeCursor: 'UPDATE t SET a = 1 WHERE id = 2;',
        afterCursor: '',
        noErrors: true,
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should handle "DELETE FROM t WHERE id = 2;"', () => {
      assertAutoComplete({
        beforeCursor: 'DELETE FROM t WHERE id = 2;',
        afterCursor: '',
        noErrors: true,
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should handle "WITH a AS (SELECT 1 FROM dual) SELECT * FROM a;"', () => {
      assertAutoComplete({
        beforeCursor: 'WITH a AS (SELECT 1 FROM dual) SELECT * FROM a;',
        afterCursor: '',
        noErrors: true,
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });
  });

  describe('Completions', () => {
    it('should suggest tables and databases for "SELECT * FROM |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: {
            appendDot: true
          }
        }
      });
    });

    it('should suggest columns for "SELECT t.| FROM t"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT t.',
        afterCursor: ' FROM t',
        containsKeywords: ['*'],
        expectedResult: {
          lowerCase: false,
          suggestColumns: {
            source: 'select',
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest columns and filters for "SELECT * FROM t WHERE |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t WHERE ',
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

    it('should suggest columns and group bys for "SELECT * FROM t GROUP BY |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t GROUP BY ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestColumns: {
            source: 'group by',
            tables: [{ identifierChain: [{ name: 't' }] }]
          },
          suggestGroupBys: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest columns and order bys for "SELECT * FROM t ORDER BY |"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM t ORDER BY ',
        afterCursor: '',
        containsKeywords: ['CASE', 'EXISTS', 'NOT'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {},
          suggestAnalyticFunctions: true,
          suggestColumns: {
            source: 'order by',
            tables: [{ identifierChain: [{ name: 't' }] }]
          },
          suggestOrderBys: {
            tables: [{ identifierChain: [{ name: 't' }] }]
          }
        }
      });
    });

    it('should suggest tables for "SELECT * FROM "tes|"', () => {
      assertAutoComplete({
        beforeCursor: 'SELECT * FROM "tes',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestTables: {
            appendBacktick: true
          },
          suggestDatabases: {
            appendDot: true,
            appendBacktick: true
          }
        }
      });
    });

    it('should not append a quote for columns after a closed double quoted identifier', () => {
      const result = oracleAutocompleteParser.parseSql('SELECT * FROM "My Table" WHERE ena', '', false);

      expect(result.suggestColumns.appendBacktick).toBeUndefined();
    });
  });

  describe('Error Handling', () => {
    it('should suggest keywords for "bla; |"', () => {
      assertAutoComplete({
        beforeCursor: 'bla; ',
        afterCursor: '',
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest keywords for "FROM; |"', () => {
      assertAutoComplete({
        beforeCursor: 'FROM; ',
        afterCursor: '',
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest keywords for "INTO USE; |"', () => {
      assertAutoComplete({
        beforeCursor: 'INTO USE; ',
        afterCursor: '',
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest keywords for "Åäö; |"', () => {
      assertAutoComplete({
        beforeCursor: 'Åäö; ',
        afterCursor: '',
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest keywords for "|; SELECT LIMIT 10"', () => {
      assertAutoComplete({
        beforeCursor: '',
        afterCursor: '; SELECT LIMIT 10',
        containsKeywords: ['SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });
  });

  describe('Oracle DDL and PL/SQL completions', () => {
    it('should suggest DDL keywords for "DROP |"', () => {
      assertAutoComplete({
        beforeCursor: 'DROP ',
        afterCursor: '',
        containsKeywords: ['FUNCTION', 'INDEX', 'PACKAGE', 'PROCEDURE', 'SEQUENCE', 'SYNONYM', 'TABLE', 'TRIGGER', 'TYPE', 'VIEW'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest databases for "DROP PROCEDURE |" and "DROP TYPE BODY |"', () => {
      assertAutoComplete({
        beforeCursor: 'DROP PROCEDURE ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestDatabases: { appendDot: true }
        }
      });
      assertAutoComplete({
        beforeCursor: 'DROP TYPE BODY ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest BODY for "DROP PACKAGE |" and "ALTER TYPE |"', () => {
      assertAutoComplete({
        beforeCursor: 'DROP PACKAGE ',
        afterCursor: '',
        containsKeywords: ['BODY'],
        expectedResult: {
          lowerCase: false,
          suggestDatabases: { appendDot: true }
        }
      });
      assertAutoComplete({
        beforeCursor: 'ALTER TYPE ',
        afterCursor: '',
        containsKeywords: ['BODY'],
        expectedResult: {
          lowerCase: false,
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest the alterable object types for "ALTER |"', () => {
      assertAutoComplete({
        beforeCursor: 'ALTER ',
        afterCursor: '',
        containsKeywords: ['FUNCTION', 'INDEX', 'PACKAGE', 'PROCEDURE', 'SEQUENCE', 'SESSION', 'TABLE', 'TRIGGER', 'TYPE', 'VIEW'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest COMPILE for "ALTER VIEW v |" and the index options for "ALTER INDEX i |"', () => {
      assertAutoComplete({
        beforeCursor: 'ALTER VIEW v ',
        afterCursor: '',
        containsKeywords: ['COMPILE'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'ALTER INDEX i ',
        afterCursor: '',
        containsKeywords: ['DISABLE', 'ENABLE', 'REBUILD', 'RENAME', 'UNUSABLE'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest CASCADE CONSTRAINTS after a dropped column', () => {
      assertAutoComplete({
        beforeCursor: 'ALTER TABLE t DROP COLUMN a ',
        afterCursor: '',
        containsKeywords: ['CASCADE', 'CASCADE CONSTRAINTS'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest the PL/SQL object types for "CREATE OR REPLACE |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE OR REPLACE ',
        afterCursor: '',
        containsKeywords: ['FUNCTION', 'PACKAGE', 'PROCEDURE', 'TRIGGER', 'TYPE', 'VIEW'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest BODY for "CREATE OR REPLACE TYPE |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE OR REPLACE TYPE ',
        afterCursor: '',
        containsKeywords: ['BODY'],
        expectedResult: {
          lowerCase: false,
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest OBJECT for "CREATE OR REPLACE TYPE t AS |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE OR REPLACE TYPE t AS ',
        afterCursor: ' OBJECT (a NUMBER)',
        containsKeywords: ['OBJECT', 'TABLE', 'VARRAY'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest tables for "CREATE OR REPLACE TRIGGER trg BEFORE INSERT ON |"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE OR REPLACE TRIGGER trg BEFORE INSERT ON ',
        afterCursor: ' BEGIN NULL; END;',
        expectedResult: {
          lowerCase: false,
          suggestTables: {},
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest PL/SQL statements after ELSIF and ELSE', () => {
      const keywords = ['BEGIN', 'CASE', 'CLOSE', 'COMMIT', 'CONTINUE', 'DECLARE', 'DELETE', 'EXECUTE', 'EXIT', 'FETCH', 'FORALL', 'GOTO', 'IF', 'INSERT', 'LOOP', 'MERGE', 'NULL', 'OPEN', 'PIPE', 'RAISE', 'RETURN', 'ROLLBACK', 'SAVEPOINT', 'SELECT', 'UPDATE', 'WHILE'];
      assertAutoComplete({
        beforeCursor: 'BEGIN IF v THEN NULL; ELSIF v2 THEN ',
        afterCursor: ' END IF; END;',
        containsKeywords: keywords,
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'BEGIN IF v THEN NULL; ELSE ',
        afterCursor: ' END IF; END;',
        containsKeywords: keywords,
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest an expression for "ELSIF |" and THEN for "ELSIF v2 |"', () => {
      const result = oracleAutocompleteParser.parseSql('BEGIN IF v THEN NULL; ELSIF ', ' THEN NULL; END IF; END;', false);

      expect(result.suggestKeywords.map(keyword => keyword.value)).toEqual(['CASE', 'FALSE', 'NULL', 'TRUE', 'EXISTS', 'NOT']);
      expect(result.suggestFunctions).toEqual({});
      assertAutoComplete({
        beforeCursor: 'BEGIN IF v THEN NULL; ELSIF v2 ',
        afterCursor: ' THEN NULL; END IF; END;',
        expectedResult: {
          lowerCase: false,
          suggestKeywords: ['THEN']
        }
      });
    });

    it('should suggest statements after an exception handler', () => {
      assertAutoComplete({
        beforeCursor: 'BEGIN NULL; EXCEPTION WHEN OTHERS THEN ',
        afterCursor: ' END;',
        containsKeywords: ['BEGIN', 'CASE', 'COMMIT', 'DELETE', 'IF', 'INSERT', 'LOOP', 'MERGE', 'NULL', 'RAISE', 'SELECT', 'UPDATE'],
        expectedResult: {
          lowerCase: false
        }
      });
      assertAutoComplete({
        beforeCursor: 'BEGIN NULL; EXCEPTION WHEN ',
        afterCursor: ' THEN NULL; END;',
        expectedResult: {
          lowerCase: false,
          suggestKeywords: ['OTHERS'],
          suggestDatabases: { appendDot: true }
        }
      });
    });

    it('should suggest values inside "INSERT INTO t VALUES (|)"', () => {
      assertAutoComplete({
        beforeCursor: 'INSERT INTO t VALUES (',
        afterCursor: ')',
        containsKeywords: ['CASE', 'FALSE', 'NULL', 'TRUE'],
        expectedResult: {
          lowerCase: false,
          suggestFunctions: {}
        }
      });
    });

    it('should suggest values for "INSERT ALL WHEN | THEN INTO t VALUES (1) SELECT 1 FROM dual"', () => {
      const result = oracleAutocompleteParser.parseSql(
        'INSERT ALL WHEN ',
        ' THEN INTO t VALUES (1) SELECT 1 FROM dual',
        false
      );

      expect(result.suggestKeywords.map(keyword => keyword.value)).toEqual(['CASE', 'FALSE', 'NULL', 'TRUE', 'EXISTS', 'NOT']);
      expect(result.suggestFunctions).toEqual({});
    });

    it('should suggest column types for "CREATE TABLE t (a NUMBER, |)"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE TABLE t (a NUMBER, ',
        afterCursor: ')',
        containsKeywords: ['NUMBER', 'VARCHAR2', 'DATE'],
        expectedResult: {
          lowerCase: false
        }
      });
    });

    it('should suggest WHEN for "MERGE INTO t USING s ON (t.id = s.id) |"', () => {
      assertAutoComplete({
        beforeCursor: 'MERGE INTO t USING s ON (t.id = s.id) ',
        afterCursor: '',
        expectedResult: {
          lowerCase: false,
          suggestKeywords: ['WHEN']
        }
      });
    });

    it('should suggest columns for "CREATE VIEW v (a, |) AS SELECT a FROM t"', () => {
      assertAutoComplete({
        beforeCursor: 'CREATE VIEW v (a, ',
        afterCursor: ') AS SELECT a FROM t',
        expectedResult: {
          lowerCase: false,
          suggestColumns: { tables: [{ identifierChain: [{ name: 't' }] }] }
        }
      });
    });

    it('should suggest BEGIN and DECLARE for "|"', () => {
      assertAutoComplete({
        beforeCursor: '',
        afterCursor: '',
        containsKeywords: ['BEGIN', 'DECLARE', 'SELECT'],
        expectedResult: {
          lowerCase: false
        }
      });
    });
  });

  describe('partial removal', () => {
    it('should identify part lengths', () => {
      assertPartials(oracleAutocompleteParser);
    });
  });
});
