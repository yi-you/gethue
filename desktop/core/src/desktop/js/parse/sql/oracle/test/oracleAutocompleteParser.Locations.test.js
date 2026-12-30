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

// prettier-ignore-start
describe('oracleAutocompleteParser.js locations', () => {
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

  it('should report locations for double-quoted identifiers "SELECT \\"My Col\\" FROM \\"My Table\\";"', () => {
    assertLocations({
      beforeCursor: 'SELECT "My Col" FROM "My Table";',
      expectedLocations: [
        {
          type: 'statement',
          location: { first_line: 1, last_line: 1, first_column: 1, last_column: 32 }
        },
        {
          type: 'selectList',
          missing: false,
          location: { first_line: 1, last_line: 1, first_column: 8, last_column: 16 }
        },
        {
          type: 'column',
          location: { first_line: 1, last_line: 1, first_column: 8, last_column: 16 },
          identifierChain: [{ name: 'My Col' }],
          qualified: false,
          tables: [{ identifierChain: [{ name: 'My Table' }] }]
        },
        {
          type: 'table',
          location: { first_line: 1, last_line: 1, first_column: 22, last_column: 32 },
          identifierChain: [{ name: 'My Table' }]
        },
        {
          type: 'whereClause',
          missing: true,
          location: { first_line: 1, last_line: 1, first_column: 32, last_column: 32 }
        },
        {
          type: 'limitClause',
          missing: true,
          location: { first_line: 1, last_line: 1, first_column: 32, last_column: 32 }
        }
      ]
    });
  });

  it('should report locations for "select cos(1) as foo from customers order by foo; "', () => {
    assertLocations({
      beforeCursor: 'select cos(1) as foo from customers order by foo; ',
      expectedLocations: [
        {
          type: 'statement',
          location: { first_line: 1, last_line: 1, first_column: 1, last_column: 49 }
        },
        {
          type: 'selectList',
          missing: false,
          location: { first_line: 1, last_line: 1, first_column: 8, last_column: 21 }
        },
        {
          type: 'function',
          location: { first_line: 1, last_line: 1, first_column: 8, last_column: 10 },
          function: 'cos'
        },
        {
          type: 'functionArgument',
          location: { first_line: 1, last_line: 1, first_column: 12, last_column: 13 },
          function: 'cos',
          argumentPosition: 0,
          identifierChain: [{ name: 'cos' }],
          expression: { types: ['NUMBER'], text: '1' }
        },
        {
          type: 'alias',
          source: 'column',
          alias: 'foo',
          location: { first_line: 1, last_line: 1, first_column: 18, last_column: 21 },
          parentLocation: { first_line: 1, last_line: 1, first_column: 8, last_column: 14 }
        },
        {
          type: 'table',
          location: { first_line: 1, last_line: 1, first_column: 27, last_column: 36 },
          identifierChain: [{ name: 'customers' }]
        },
        {
          type: 'whereClause',
          missing: true,
          location: { first_line: 1, last_line: 1, first_column: 36, last_column: 36 }
        },
        {
          type: 'alias',
          location: { first_line: 1, last_line: 1, first_column: 46, last_column: 49 },
          source: 'column',
          alias: 'foo',
          parentLocation: { first_line: 1, last_line: 1, first_column: 8, last_column: 14 }
        },
        {
          type: 'limitClause',
          missing: true,
          location: { first_line: 1, last_line: 1, first_column: 49, last_column: 49 }
        }
      ]
    });
  });

  it('should report locations for "SELECT t.id FROM db.tbl t;"', () => {
    assertLocations({
      beforeCursor: 'SELECT t.id FROM db.tbl t;',
      expectedLocations: [
        {
          type: 'statement',
          location: { first_line: 1, last_line: 1, first_column: 1, last_column: 26 }
        },
        {
          type: 'selectList',
          missing: false,
          location: { first_line: 1, last_line: 1, first_column: 8, last_column: 12 }
        },
        {
          type: 'table',
          location: { first_line: 1, last_line: 1, first_column: 8, last_column: 9 },
          identifierChain: [{ name: 'db' }, { name: 'tbl' }]
        },
        {
          type: 'column',
          location: { first_line: 1, last_line: 1, first_column: 10, last_column: 12 },
          identifierChain: [{ name: 'id' }],
          qualified: true,
          tables: [{ identifierChain: [{ name: 'db' }, { name: 'tbl' }], alias: 't' }]
        },
        {
          type: 'database',
          location: { first_line: 1, last_line: 1, first_column: 18, last_column: 20 },
          identifierChain: [{ name: 'db' }]
        },
        {
          type: 'table',
          location: { first_line: 1, last_line: 1, first_column: 21, last_column: 24 },
          identifierChain: [{ name: 'db' }, { name: 'tbl' }]
        },
        {
          type: 'alias',
          source: 'table',
          alias: 't',
          location: { first_line: 1, last_line: 1, first_column: 25, last_column: 26 },
          identifierChain: [{ name: 'db' }, { name: 'tbl' }]
        },
        {
          type: 'whereClause',
          missing: true,
          location: { first_line: 1, last_line: 1, first_column: 26, last_column: 26 }
        },
        {
          type: 'limitClause',
          missing: true,
          location: { first_line: 1, last_line: 1, first_column: 26, last_column: 26 }
        }
      ]
    });
  });

  it('should report locations for quoted identifiers and aliases "SELECT \\"a\\".\\"b\\" FROM \\"t\\" \\"a\\";"', () => {
    assertLocations({
      beforeCursor: 'SELECT "a"."b" FROM "t" "a";',
      expectedLocations: [
        {
          type: 'statement',
          location: { first_line: 1, last_line: 1, first_column: 1, last_column: 28 }
        },
        {
          type: 'selectList',
          missing: false,
          location: { first_line: 1, last_line: 1, first_column: 8, last_column: 15 }
        },
        {
          type: 'table',
          location: { first_line: 1, last_line: 1, first_column: 8, last_column: 11 },
          identifierChain: [{ name: 't' }]
        },
        {
          type: 'column',
          location: { first_line: 1, last_line: 1, first_column: 12, last_column: 15 },
          identifierChain: [{ name: 'b' }],
          qualified: true,
          tables: [{ identifierChain: [{ name: 't' }], alias: 'a' }]
        },
        {
          type: 'table',
          location: { first_line: 1, last_line: 1, first_column: 21, last_column: 24 },
          identifierChain: [{ name: 't' }]
        },
        {
          type: 'alias',
          source: 'table',
          alias: 'a',
          location: { first_line: 1, last_line: 1, first_column: 25, last_column: 28 },
          identifierChain: [{ name: 't' }]
        },
        {
          type: 'whereClause',
          missing: true,
          location: { first_line: 1, last_line: 1, first_column: 28, last_column: 28 }
        },
        {
          type: 'limitClause',
          missing: true,
          location: { first_line: 1, last_line: 1, first_column: 28, last_column: 28 }
        }
      ]
    });
  });
});
// prettier-ignore-end
