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

import plsqlStatementsParser from './plsqlStatementsParser';
import { testParser, runSharedStatementsParserTests } from './sharedStatementsParserTests.ts';

describe('plsqlStatementsParser.ts', () => {
  runSharedStatementsParserTests(plsqlStatementsParser);

  it('should split an anonymous block terminated by a standalone / and the following SQL', () => {
    const input = ['BEGIN', '  NULL;', 'END;', '/', 'SELECT 1 FROM dual;'].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: 'BEGIN\n  NULL;\nEND;',
        location: { first_line: 1, first_column: 0, last_line: 3, last_column: 4 },
        firstToken: 'BEGIN'
      },
      {
        statement: 'SELECT 1 FROM dual;',
        location: { first_line: 5, first_column: 0, last_line: 5, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should split an anonymous block followed directly by SQL', () => {
    const input = ['BEGIN', '  NULL;', 'END;', 'SELECT 1 FROM dual;'].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: 'BEGIN\n  NULL;\nEND;',
        location: { first_line: 1, first_column: 0, last_line: 3, last_column: 4 },
        firstToken: 'BEGIN'
      },
      {
        statement: '\nSELECT 1 FROM dual;',
        location: { first_line: 3, first_column: 4, last_line: 4, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should split a procedure with a labeled END and a standalone /', () => {
    const input = [
      'CREATE OR REPLACE PROCEDURE p IS',
      '  v NUMBER;',
      'BEGIN',
      '  v := 1;',
      'END p;',
      '/'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: [
          'CREATE OR REPLACE PROCEDURE p IS',
          '  v NUMBER;',
          'BEGIN',
          '  v := 1;',
          'END p;'
        ].join('\n'),
        location: { first_line: 1, first_column: 0, last_line: 5, last_column: 6 },
        firstToken: 'CREATE'
      }
    ]);
  });

  it('should split a function with IF, LOOP, CASE, nested BEGIN and labeled END', () => {
    const input = [
      'CREATE OR REPLACE FUNCTION f RETURN NUMBER IS',
      '  v NUMBER := 0;',
      'BEGIN',
      '  IF v = 0 THEN',
      '    v := CASE WHEN 1 = 1 THEN 1 ELSE 0 END;',
      '  END IF;',
      '  FOR i IN 1..3 LOOP',
      '    BEGIN',
      '      v := v + i;',
      '    END;',
      '  END LOOP;',
      '  CASE v',
      '    WHEN 1 THEN NULL;',
      '    ELSE NULL;',
      '  END CASE;',
      '  RETURN v;',
      'END f;',
      '/',
      'SELECT f() FROM dual;'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input.split('\n').slice(0, 17).join('\n'),
        location: { first_line: 1, first_column: 0, last_line: 17, last_column: 6 },
        firstToken: 'CREATE'
      },
      {
        statement: 'SELECT f() FROM dual;',
        location: { first_line: 19, first_column: 0, last_line: 19, last_column: 21 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should split a package specification', () => {
    const input = [
      'CREATE OR REPLACE PACKAGE my_pkg AS',
      '  PROCEDURE p(a NUMBER);',
      '  FUNCTION f RETURN NUMBER;',
      'END my_pkg;',
      '/'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input.split('\n').slice(0, 4).join('\n'),
        location: { first_line: 1, first_column: 0, last_line: 4, last_column: 11 },
        firstToken: 'CREATE'
      }
    ]);
  });

  it('should split a package body with procedure and function bodies', () => {
    const input = [
      'CREATE OR REPLACE PACKAGE BODY my_pkg IS',
      '  PROCEDURE p(a NUMBER) IS',
      '  BEGIN',
      '    NULL;',
      '  END p;',
      '  FUNCTION f RETURN NUMBER IS',
      '  BEGIN',
      '    RETURN 1;',
      '  END f;',
      'END my_pkg;',
      '/'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input.split('\n').slice(0, 10).join('\n'),
        location: { first_line: 1, first_column: 0, last_line: 10, last_column: 11 },
        firstToken: 'CREATE'
      }
    ]);
  });

  it('should split a package body with an initialization section', () => {
    const input = [
      'CREATE OR REPLACE PACKAGE BODY my_pkg IS',
      '  PROCEDURE p IS',
      '  BEGIN',
      '    NULL;',
      '  END p;',
      'BEGIN',
      '  p;',
      'END my_pkg;',
      '/'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input.split('\n').slice(0, 8).join('\n'),
        location: { first_line: 1, first_column: 0, last_line: 8, last_column: 11 },
        firstToken: 'CREATE'
      }
    ]);
  });

  it('should split a type body', () => {
    const input = [
      'CREATE OR REPLACE TYPE BODY my_type AS',
      '  MEMBER PROCEDURE p IS',
      '  BEGIN',
      '    NULL;',
      '  END p;',
      'END;',
      '/'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input.split('\n').slice(0, 6).join('\n'),
        location: { first_line: 1, first_column: 0, last_line: 6, last_column: 4 },
        firstToken: 'CREATE'
      }
    ]);
  });

  it('should not treat a CREATE TYPE specification as a PL/SQL block', () => {
    const input =
      'CREATE OR REPLACE TYPE my_type AS OBJECT (a NUMBER);\nSELECT 1 FROM dual;';
    testParser(plsqlStatementsParser, input, [
      {
        statement: 'CREATE OR REPLACE TYPE my_type AS OBJECT (a NUMBER);',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 52 },
        firstToken: 'CREATE'
      },
      {
        statement: '\nSELECT 1 FROM dual;',
        location: { first_line: 1, first_column: 52, last_line: 2, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should split an anonymous block with nested BEGIN...END', () => {
    const input = ['BEGIN', '  BEGIN', '    NULL;', '  END;', 'END;'].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 5, last_column: 4 },
        firstToken: 'BEGIN'
      }
    ]);
  });

  it('should handle END IF, END LOOP and END CASE without ending the block', () => {
    const input = [
      'BEGIN',
      '  IF 1 = 1 THEN',
      '    NULL;',
      '  ELSIF 2 = 2 THEN',
      '    NULL;',
      '  ELSE',
      '    NULL;',
      '  END IF;',
      '  LOOP',
      '    EXIT WHEN 1 = 1;',
      '  END LOOP;',
      '  CASE 1',
      '    WHEN 1 THEN NULL;',
      '  END CASE;',
      'END;'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 15, last_column: 4 },
        firstToken: 'BEGIN'
      }
    ]);
  });

  it('should handle nested CASE expressions in a PL/SQL block', () => {
    const input = [
      'BEGIN',
      '  v := CASE WHEN a THEN CASE WHEN b THEN 1 ELSE 2 END END;',
      'END;'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 3, last_column: 4 },
        firstToken: 'BEGIN'
      }
    ]);
  });

  it('should handle a DECLARE block with a local procedure and a labeled END', () => {
    const input = [
      'DECLARE',
      '  PROCEDURE inner_p IS',
      '  BEGIN',
      '    NULL;',
      '  END inner_p;',
      'BEGIN',
      '  inner_p;',
      'END;'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 8, last_column: 4 },
        firstToken: 'DECLARE'
      }
    ]);
  });

  it('should handle nested blocks and labels inside a DECLARE block', () => {
    const input = [
      'DECLARE',
      '  v NUMBER := 0;',
      'BEGIN',
      '  <<inner>>',
      '  BEGIN',
      '    v := 1;',
      '  END inner;',
      '  NULL;',
      'END outer_label;'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 9, last_column: 16 },
        firstToken: 'DECLARE'
      }
    ]);
  });

  it('should handle a leading label on an anonymous block', () => {
    const input = ['<<outer>>', 'BEGIN', '  NULL;', 'END outer;'].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 4, last_column: 10 },
        firstToken: 'BEGIN'
      }
    ]);
  });

  it('should use a standalone / to terminate SQL without a semicolon', () => {
    const input = ['SELECT 1 FROM dual', '/', 'SELECT 2 FROM dual;'].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: 'SELECT 1 FROM dual',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 18 },
        firstToken: 'SELECT'
      },
      {
        statement: 'SELECT 2 FROM dual;',
        location: { first_line: 3, first_column: 0, last_line: 3, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should allow whitespace around a standalone / and start the next statement on the next line', () => {
    const input = ['SELECT 1', '   /   ', 'SELECT 2;'].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: 'SELECT 1',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 8 },
        firstToken: 'SELECT'
      },
      {
        statement: 'SELECT 2;',
        location: { first_line: 3, first_column: 0, last_line: 3, last_column: 9 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should not treat the division operator as a separator', () => {
    const input = ['SELECT a / b FROM t;', 'SELECT c / d FROM u;'].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: 'SELECT a / b FROM t;',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 20 },
        firstToken: 'SELECT'
      },
      {
        statement: '\nSELECT c / d FROM u;',
        location: { first_line: 1, first_column: 20, last_line: 2, last_column: 20 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should ignore a standalone / line that follows a terminated block', () => {
    const input = ['BEGIN', '  NULL;', 'END;', '/', '/', 'SELECT 1;'].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: 'BEGIN\n  NULL;\nEND;',
        location: { first_line: 1, first_column: 0, last_line: 3, last_column: 4 },
        firstToken: 'BEGIN'
      },
      {
        statement: 'SELECT 1;',
        location: { first_line: 6, first_column: 0, last_line: 6, last_column: 9 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should return a single fallback statement for input containing only standalone / lines', () => {
    testParser(plsqlStatementsParser, '/', [
      {
        statement: '/',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 1 }
      }
    ]);
    testParser(plsqlStatementsParser, '/\n/\n', [
      {
        statement: '/\n/\n',
        location: { first_line: 1, first_column: 0, last_line: 3, last_column: 0 }
      }
    ]);
  });

  it('should split a CASE statement containing a nested BEGIN...END block', () => {
    const input = [
      'BEGIN',
      '  CASE x',
      '    WHEN 1 THEN',
      '      BEGIN NULL; END;',
      '  END CASE;',
      'END;',
      'SELECT 1 FROM dual;'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input.split('\n').slice(0, 6).join('\n'),
        location: { first_line: 1, first_column: 0, last_line: 6, last_column: 4 },
        firstToken: 'BEGIN'
      },
      {
        statement: '\nSELECT 1 FROM dual;',
        location: { first_line: 6, first_column: 4, last_line: 7, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should split a CALL trigger without BEGIN...END and a following statement', () => {
    const trigger =
      'CREATE OR REPLACE TRIGGER trg BEFORE INSERT ON t FOR EACH ROW CALL my_proc();';
    const input = trigger + '\nSELECT 1 FROM dual;';
    testParser(plsqlStatementsParser, input, [
      {
        statement: trigger,
        location: {
          first_line: 1,
          first_column: 0,
          last_line: 1,
          last_column: trigger.length
        },
        firstToken: 'CREATE'
      },
      {
        statement: '\nSELECT 1 FROM dual;',
        location: {
          first_line: 1,
          first_column: trigger.length,
          last_line: 2,
          last_column: 19
        },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should split an external Java procedure and a following statement', () => {
    const procedure = "CREATE OR REPLACE PROCEDURE p AS LANGUAGE JAVA NAME 'C.m(int)';";
    const input = procedure + '\nSELECT 1 FROM dual;';
    testParser(plsqlStatementsParser, input, [
      {
        statement: procedure,
        location: {
          first_line: 1,
          first_column: 0,
          last_line: 1,
          last_column: procedure.length
        },
        firstToken: 'CREATE'
      },
      {
        statement: '\nSELECT 1 FROM dual;',
        location: {
          first_line: 1,
          first_column: procedure.length,
          last_line: 2,
          last_column: 19
        },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should split a package spec with CAST in a parameter default and a following statement', () => {
    const input = [
      'CREATE OR REPLACE PACKAGE pkg AS',
      '  PROCEDURE p(x NUMBER DEFAULT CAST(1 AS NUMBER));',
      'END pkg;',
      'SELECT 1 FROM dual;'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input.split('\n').slice(0, 3).join('\n'),
        location: { first_line: 1, first_column: 0, last_line: 3, last_column: 8 },
        firstToken: 'CREATE'
      },
      {
        statement: '\nSELECT 1 FROM dual;',
        location: { first_line: 3, first_column: 8, last_line: 4, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should split a compound trigger whose name is compound', () => {
    const input = [
      'CREATE OR REPLACE TRIGGER compound FOR INSERT ON t COMPOUND TRIGGER',
      '  BEFORE STATEMENT IS',
      '  BEGIN NULL; END BEFORE STATEMENT;',
      'END compound;',
      '/',
      'SELECT 1 FROM dual;'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input.split('\n').slice(0, 4).join('\n'),
        location: { first_line: 1, first_column: 0, last_line: 4, last_column: 13 },
        firstToken: 'CREATE'
      },
      {
        statement: 'SELECT 1 FROM dual;',
        location: { first_line: 6, first_column: 0, last_line: 6, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should ignore an inline slash after a terminated statement and trailing comments', () => {
    testParser(plsqlStatementsParser, 'BEGIN NULL; END; /', [
      {
        statement: 'BEGIN NULL; END;',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 16 },
        firstToken: 'BEGIN'
      }
    ]);
    testParser(plsqlStatementsParser, 'BEGIN NULL; END;\n-- trailing comment', [
      {
        statement: 'BEGIN NULL; END;',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 16 },
        firstToken: 'BEGIN'
      }
    ]);
    testParser(plsqlStatementsParser, 'BEGIN NULL; END;\n-- End of block\n/\nSELECT 1;', [
      {
        statement: 'BEGIN NULL; END;',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 16 },
        firstToken: 'BEGIN'
      },
      {
        statement: 'SELECT 1;',
        location: { first_line: 4, first_column: 0, last_line: 4, last_column: 9 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should protect semicolons and slashes inside single-quoted strings', () => {
    const input = "SELECT 'a / b; c' FROM dual;\nSELECT 2 FROM dual;";
    testParser(plsqlStatementsParser, input, [
      {
        statement: "SELECT 'a / b; c' FROM dual;",
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 28 },
        firstToken: 'SELECT'
      },
      {
        statement: '\nSELECT 2 FROM dual;',
        location: { first_line: 1, first_column: 28, last_line: 2, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should handle escaped single quotes in strings', () => {
    const input = "SELECT 'it''s; ok' FROM dual;\nSELECT 2 FROM dual;";
    testParser(plsqlStatementsParser, input, [
      {
        statement: "SELECT 'it''s; ok' FROM dual;",
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 29 },
        firstToken: 'SELECT'
      },
      {
        statement: '\nSELECT 2 FROM dual;',
        location: { first_line: 1, first_column: 29, last_line: 2, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should protect semicolons inside q-quoted strings', () => {
    const input = "SELECT q'[a; b / c]' FROM dual;\nSELECT 2 FROM dual;";
    testParser(plsqlStatementsParser, input, [
      {
        statement: "SELECT q'[a; b / c]' FROM dual;",
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 31 },
        firstToken: 'SELECT'
      },
      {
        statement: '\nSELECT 2 FROM dual;',
        location: { first_line: 1, first_column: 31, last_line: 2, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should protect all q-quote delimiter styles', () => {
    const inputs = [
      "SELECT q'{a; b}' FROM dual;",
      "SELECT q'(a; b)' FROM dual;",
      "SELECT q'<a; b>' FROM dual;",
      "SELECT q'!a; b!' FROM dual;",
      "SELECT Q'[a; b]' FROM dual;",
      "SELECT nq'[a; b]' FROM dual;"
    ];
    inputs.forEach(input => {
      testParser(plsqlStatementsParser, input, [
        {
          statement: input,
          location: { first_line: 1, first_column: 0, last_line: 1, last_column: input.length },
          firstToken: 'SELECT'
        }
      ]);
    });
  });

  it('should protect semicolons inside national character strings', () => {
    const input = "SELECT N'it''s; ok' FROM dual;";
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: input.length },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should handle an unclosed q-quote literal', () => {
    const input = "SELECT q'[abc";
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: input.length },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should ignore semicolons and slashes in comments and skip comments for firstToken', () => {
    const input = ['-- comment ; /', '/* block ; / comment */', 'SELECT 1 FROM dual;'].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 3, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should ignore semicolons in optimizer hints', () => {
    const input = 'SELECT /*+ FULL(t) ; / */ 1 FROM dual;';
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: input.length },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should protect semicolons inside double-quoted identifiers with escaped quotes', () => {
    const input = 'SELECT "a;""b" FROM t;';
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 22 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should handle CRLF line endings', () => {
    const input = [
      'BEGIN',
      '  NULL;',
      'END;',
      '/',
      'SELECT 1 FROM dual;'
    ].join('\r\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: 'BEGIN\r\n  NULL;\r\nEND;',
        location: { first_line: 1, first_column: 0, last_line: 3, last_column: 4 },
        firstToken: 'BEGIN'
      },
      {
        statement: 'SELECT 1 FROM dual;',
        location: { first_line: 5, first_column: 0, last_line: 5, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should split mixed SQL and PL/SQL statements', () => {
    const input = [
      'SELECT 1 FROM dual;',
      'BEGIN',
      '  NULL;',
      'END;',
      '/',
      'SELECT 2 FROM dual;',
      'CREATE OR REPLACE PROCEDURE p IS',
      'BEGIN',
      '  NULL;',
      'END;',
      '/',
      'SELECT 3 FROM dual;'
    ].join('\n');
    testParser(plsqlStatementsParser, input, [
      {
        statement: 'SELECT 1 FROM dual;',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 19 },
        firstToken: 'SELECT'
      },
      {
        statement: '\nBEGIN\n  NULL;\nEND;',
        location: { first_line: 1, first_column: 19, last_line: 4, last_column: 4 },
        firstToken: 'BEGIN'
      },
      {
        statement: 'SELECT 2 FROM dual;',
        location: { first_line: 6, first_column: 0, last_line: 6, last_column: 19 },
        firstToken: 'SELECT'
      },
      {
        statement: '\nCREATE OR REPLACE PROCEDURE p IS\nBEGIN\n  NULL;\nEND;',
        location: { first_line: 6, first_column: 19, last_line: 10, last_column: 4 },
        firstToken: 'CREATE'
      },
      {
        statement: 'SELECT 3 FROM dual;',
        location: { first_line: 12, first_column: 0, last_line: 12, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should detect firstToken after leading comments', () => {
    const input = '-- c\nSELECT 1 FROM dual;';
    testParser(plsqlStatementsParser, input, [
      {
        statement: input,
        location: { first_line: 1, first_column: 0, last_line: 2, last_column: 19 },
        firstToken: 'SELECT'
      }
    ]);
  });

  it('should extract the database from USE statements', () => {
    testParser(plsqlStatementsParser, 'USE db;', [
      {
        statement: 'USE db;',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 7 },
        firstToken: 'USE',
        database: 'db'
      }
    ]);
    testParser(plsqlStatementsParser, 'USE `db;`;', [
      {
        statement: 'USE `db;`;',
        location: { first_line: 1, first_column: 0, last_line: 1, last_column: 10 },
        firstToken: 'USE',
        database: 'db;'
      }
    ]);
    const commented = '-- commented USE statement\nUSE boo;';
    testParser(plsqlStatementsParser, commented, [
      {
        statement: commented,
        location: { first_line: 1, first_column: 0, last_line: 2, last_column: 8 },
        firstToken: 'USE',
        database: 'boo'
      }
    ]);
  });
});
