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

  describe('partial removal', () => {
    it('should identify part lengths', () => {
      assertPartials(oracleAutocompleteParser);
    });
  });
});
