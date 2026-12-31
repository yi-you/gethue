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

%options case-insensitive flex
%s between
%x hdfs singleQuotedValue backtickedValue
%%

\s                                         { /* skip whitespace */ }
'--'.*                                     { /* skip comments */ }
[/][*][^*]*[*]+([^/*][^*]*[*]+)*[/]        { /* skip comments, including hints */ }

'\u2020'                                   { parser.yy.partialCursor = false; parser.yy.cursorFound = yylloc; return 'CURSOR'; }
'\u2021'                                   { parser.yy.partialCursor = true; parser.yy.cursorFound = yylloc; return 'PARTIAL_CURSOR'; }

<between>'AND'                             { this.popState(); return 'BETWEEN_AND'; }

// Reserved Keywords
'ADD'                                      { return 'ADD'; }
'ALL'                                      { return 'ALL'; }
'ALTER'                                    { parser.determineCase(yytext); parser.addStatementTypeLocation('ALTER', yylloc, yy.lexer.upcomingInput()); return 'ALTER'; }
'ALWAYS'                                   { return 'ALWAYS'; }
'AND'                                      { return 'AND'; }
'ANY'                                      { return 'ANY'; }
'AS'                                       { return 'AS'; }
'ASC'                                      { return 'ASC'; }
'AUTHID'                                   { return 'AUTHID'; }
'BEGIN'                                    { return 'BEGIN'; }
'BETWEEN'                                  { this.begin('between'); return 'BETWEEN'; }
'BIGINT'                                   { return 'BIGINT'; }
'BINARY_DOUBLE'                            { return 'BINARY_DOUBLE'; }
'BINARY_FLOAT'                             { return 'BINARY_FLOAT'; }
'BITMAP'                                   { return 'BITMAP'; }
'BFILE'                                    { return 'BFILE'; }
'BLOB'                                     { return 'BLOB'; }
'BOOLEAN'                                  { return 'BOOLEAN'; }
'BY'                                       { return 'BY'; }
'BYTE'                                     { return 'BYTE'; }
'CACHE'                                    { return 'CACHE'; }
'COMPILE'                                  { return 'COMPILE'; }
'CASCADE'                                  { return 'CASCADE'; }
'CASE'                                     { return 'CASE'; }
'CHAR'                                     { return 'CHAR'; }
'CHECK'                                    { return 'CHECK'; }
'CLOB'                                     { return 'CLOB'; }
'COLUMN'                                   { return 'COLUMN'; }
'COMMENT'                                  { parser.determineCase(yytext); parser.addStatementTypeLocation('COMMENT', yylloc); return 'COMMENT'; }
'COMMIT'                                   { return 'COMMIT'; }
'CONNECT'                                  { return 'CONNECT'; }
'CONNECT_BY_ROOT'                          { return 'CONNECT_BY_ROOT'; }
'CONSTRAINT'                               { return 'CONSTRAINT'; }
'CONSTRAINTS'                              { return 'CONSTRAINTS'; }
'CREATE'                                   { parser.determineCase(yytext); parser.addStatementTypeLocation('CREATE', yylloc, yy.lexer.match + yy.lexer._input.substring(0, 100)); return 'CREATE'; }
'CROSS'                                    { return 'CROSS'; }
'CURRENT'                                  { return 'CURRENT'; }
'CURRENT_DATE'                             { return 'CURRENT_DATE'; }
'CURRENT_TIMESTAMP'                        { return 'CURRENT_TIMESTAMP'; }
'CYCLE'                                    { return 'CYCLE'; }
'DATABASE'                                 { return 'DATABASE'; }
'DATE'                                     { return 'DATE'; }
'DECIMAL'                                  { return 'DECIMAL'; }
'DEFAULT'                                  { return 'DEFAULT'; }
'DELETE'                                   { parser.determineCase(yytext); parser.addStatementTypeLocation('DELETE', yylloc); return 'DELETE'; }
'DEBUG'                                    { return 'DEBUG'; }
'DENSE_RANK'                               { return 'DENSE_RANK'; }
'DESC'                                     { return 'DESC'; }
'DISABLE'                                  { return 'DISABLE'; }
'DISTINCT'                                 { return 'DISTINCT'; }
'DIV'                                      { return 'ARITHMETIC_OPERATOR'; }
'DOUBLE'                                   { return 'DOUBLE'; }
'DROP'                                     { parser.determineCase(yytext); parser.addStatementTypeLocation('DROP', yylloc, yy.lexer.upcomingInput()); return 'DROP'; }
'DUAL'                                     { return 'DUAL'; }
'ELSE'                                     { return 'ELSE'; }
'ENABLE'                                   { return 'ENABLE'; }
'END'                                      { return 'END'; }
'EXISTS'                                   { parser.yy.correlatedSubQuery = true; return 'EXISTS'; }
'EXPLAIN'                                  { parser.determineCase(yytext); parser.addStatementTypeLocation('EXPLAIN', yylloc); return 'EXPLAIN'; }
'FALSE'                                    { return 'FALSE'; }
'FETCH'                                    { return 'FETCH'; }
'FIRST'                                    { return 'FIRST'; }
'FLOAT'                                    { return 'FLOAT'; }
'FOLLOWING'                                { return 'FOLLOWING'; }
'FOR'                                      { return 'FOR'; }
'FORCE'                                    { return 'FORCE'; }
'FOREIGN'                                  { return 'FOREIGN'; }
'FROM'                                     { parser.determineCase(yytext); return 'FROM'; }
'FULL'                                     { return 'FULL'; }
'FUNCTION'                                 { return 'FUNCTION'; }
'GENERATED'                                { return 'GENERATED'; }
'GLOBAL'                                   { return 'GLOBAL'; }
'GRANT'                                    { parser.determineCase(yytext); parser.addStatementTypeLocation('GRANT', yylloc); return 'GRANT'; }
'GROUP'                                    { return 'GROUP'; }
'HASH'                                     { return 'HASH'; }
'HAVING'                                   { return 'HAVING'; }
'EXCLUDE'                                  { return 'EXCLUDE'; }
'IDENTITY'                                 { return 'IDENTITY'; }
'INCLUDE'                                  { return 'INCLUDE'; }
'IF'                                       { return 'IF'; }
'IN'                                       { return 'IN'; }
'INCREMENT'                                { return 'INCREMENT'; }
'INDEX'                                    { return 'INDEX'; }
'INNER'                                    { return 'INNER'; }
'INSERT'                                   { parser.determineCase(yytext); parser.addStatementTypeLocation('INSERT', yylloc); return 'INSERT'; }
'INT'                                      { return 'INT'; }
'INTEGER'                                  { return 'INTEGER'; }
'INTERSECT'                                { return 'INTERSECT'; }
'INTERVAL'                                 { return 'INTERVAL'; }
'INTO'                                     { return 'INTO'; }
'IS'                                       { return 'IS'; }
'JOIN'                                     { return 'JOIN'; }
'KEEP'                                     { return 'KEEP'; }
'KEY'                                      { return 'KEY'; }
'LAST'                                     { return 'LAST'; }
'LEFT'                                     { return 'LEFT'; }
'LESS'                                     { return 'LESS'; }
'LEVEL'                                    { return 'LEVEL'; }
'LIKE'                                     { return 'LIKE'; }
'LIMIT'                                    { return 'LIMIT'; }
'LINK'                                     { return 'LINK'; }
'LIST'                                     { return 'LIST'; }
'LOCAL'                                    { return 'LOCAL'; }
'LOCKED'                                   { return 'LOCKED'; }
'LONG'                                     { return 'LONG'; }
'MATCHED'                                  { return 'MATCHED'; }
'MAXVALUE'                                 { return 'MAXVALUE'; }
'MERGE'                                    { parser.determineCase(yytext); parser.addStatementTypeLocation('MERGE', yylloc); return 'MERGE'; }
'MINUS'                                    { return 'MINUS'; }
'MINVALUE'                                 { return 'MINVALUE'; }
'MODIFY'                                   { return 'MODIFY'; }
'MONITORING'                               { return 'MONITORING'; }
'NOMINVALUE'                               { return 'NOMINVALUE'; }
'NOMONITORING'                             { return 'NOMONITORING'; }
'OBJECT'                                   { return 'OBJECT'; }
'MOVEMENT'                                 { return 'MOVEMENT'; }
'NCHAR'                                    { return 'NCHAR'; }
'NCLOB'                                    { return 'NCLOB'; }
'NEXT'                                     { return 'NEXT'; }
'NOFORCE'                                  { return 'NOFORCE'; }
'NOCACHE'                                  { return 'NOCACHE'; }
'NOCYCLE'                                  { return 'NOCYCLE'; }
'NOMAXVALUE'                               { return 'NOMAXVALUE'; }
'NOMINVALUE'                               { return 'NOMINVALUE'; }
'NOORDER'                                  { return 'NOORDER'; }
'NOPARTITION'                              { return 'NOPARTITION'; }
'NOT'                                      { return 'NOT'; }
'NOWAIT'                                   { return 'NOWAIT'; }
'NULL'                                     { return 'NULL'; }
'NULLS'                                    { return 'NULLS'; }
'NUMBER'                                   { return 'NUMBER'; }
'NUMERIC'                                  { return 'NUMERIC'; }
'NVARCHAR2'                                { return 'NVARCHAR2'; }
'OF'                                       { return 'OF'; }
'OFFSET'                                   { return 'OFFSET'; }
'ON'                                       { return 'ON'; }
'ONLY'                                     { return 'ONLY'; }
'ONLINE'                                   { return 'ONLINE'; }
'OPTION'                                   { return 'OPTION'; }
'OR'                                       { return 'OR'; }
'ORDER'                                    { return 'ORDER'; }
'OUTER'                                    { return 'OUTER'; }
'OVER'                                     { return 'OVER'; }
'PACKAGE'                                  { return 'PACKAGE'; }
'PARTITION'                                { return 'PARTITION'; }
'PARTITIONS'                               { return 'PARTITIONS'; }
'PERCENT'                                  { return 'PERCENT'; }
'PIVOT'                                    { return 'PIVOT'; }
'PLAN'                                     { return 'PLAN'; }
'PLS_INTEGER'                              { return 'PLS_INTEGER'; }
'PRAGMA'                                   { return 'PRAGMA'; }
'PRECEDING'                                { return 'PRECEDING'; }
'PRESERVE'                                 { return 'PRESERVE'; }
'PRIMARY'                                  { return 'PRIMARY'; }
'PRIOR'                                    { return 'PRIOR'; }
'PROCEDURE'                                { return 'PROCEDURE'; }
'PUBLIC'                                   { return 'PUBLIC'; }
'PURGE'                                    { return 'PURGE'; }
'RANGE'                                    { return 'RANGE'; }
'RAW'                                      { return 'RAW'; }
'REBUILD'                                  { return 'REBUILD'; }
'READ'                                     { return 'READ'; }
'REFERENCES'                               { return 'REFERENCES'; }
'REGEXP'                                   { return 'REGEXP'; }
'RENAME'                                   { return 'RENAME'; }
'REPLACE'                                  { return 'REPLACE'; }
'RETURNING'                                { return 'RETURNING'; }
'REUSE'                                    { return 'REUSE'; }
'REVOKE'                                   { parser.determineCase(yytext); parser.addStatementTypeLocation('REVOKE', yylloc); return 'REVOKE'; }
'RIGHT'                                    { return 'RIGHT'; }
'RLIKE'                                    { return 'RLIKE'; }
'ROLE'                                     { return 'ROLE'; }
'ROW'                                      { return 'ROW'; }
'ROWID'                                    { return 'ROWID'; }
'ROWNUM'                                   { return 'ROWNUM'; }
'ROWS'                                     { return 'ROWS'; }
'SCHEMA'                                   { return 'SCHEMA'; }
'SELECT'                                   { parser.determineCase(yytext); parser.addStatementTypeLocation('SELECT', yylloc); return 'SELECT'; }
'SEQUENCE'                                 { return 'SEQUENCE'; }
'SESSION'                                  { return 'SESSION'; }
'SET'                                      { parser.determineCase(yytext); return 'SET'; }
'SIBLINGS'                                 { return 'SIBLINGS'; }
'SKIP'                                     { return 'SKIP'; }
'SMALLINT'                                 { return 'SMALLINT'; }
'START'                                    { return 'START'; }
'STORAGE'                                  { return 'STORAGE'; }
'STRING'                                   { return 'STRING'; }
'SYNONYM'                                  { return 'SYNONYM'; }
'SYS_REFCURSOR'                            { return 'SYS_REFCURSOR'; }
'SYSDATE'                                  { return 'SYSDATE'; }
'SYSTIMESTAMP'                             { return 'SYSTIMESTAMP'; }
'TABLE'                                    { return 'TABLE'; }
'TABLESPACE'                               { return 'TABLESPACE'; }
'TEMPORARY'                                { return 'TEMPORARY'; }
'THAN'                                     { return 'THAN'; }
'THEN'                                     { return 'THEN'; }
'TIES'                                     { return 'TIES'; }
'TIME'                                     { return 'TIME'; }
'TIMESTAMP'                                { return 'TIMESTAMP'; }
'TINYINT'                                  { return 'TINYINT'; }
'TO'                                       { return 'TO'; }
'TRIGGER'                                  { return 'TRIGGER'; }
'TRIGGERS'                                 { return 'TRIGGERS'; }
'TRUE'                                     { return 'TRUE'; }
'TRUNCATE'                                 { parser.determineCase(yytext); parser.addStatementTypeLocation('TRUNCATE', yylloc, yy.lexer.upcomingInput()); return 'TRUNCATE'; }
'TYPE'                                     { return 'TYPE'; }
'UNBOUNDED'                                { return 'UNBOUNDED'; }
'UNION'                                    { return 'UNION'; }
'UNIQUE'                                   { return 'UNIQUE'; }
'UNPIVOT'                                  { return 'UNPIVOT'; }
'UNUSABLE'                                 { return 'UNUSABLE'; }
'UNUSED'                                   { return 'UNUSED'; }
'UPDATE'                                   { parser.determineCase(yytext); parser.addStatementTypeLocation('UPDATE', yylloc); return 'UPDATE'; }
'UROWID'                                   { return 'UROWID'; }
'USAGE'                                    { return 'USAGE'; }
'USE'                                      { parser.determineCase(yytext); return 'USE'; }
'USING'                                    { return 'USING'; }
'VALUES'                                   { return 'VALUES'; }
'VARCHAR'                                  { return 'VARCHAR'; }
'VARCHAR2'                                 { return 'VARCHAR2'; }
'VIEW'                                     { return 'VIEW'; }
'WAIT'                                     { return 'WAIT'; }
'WHEN'                                     { return 'WHEN'; }
'WHERE'                                    { return 'WHERE'; }
'WITH'                                     { parser.determineCase(yytext); return 'WITH'; }
'WITHIN'                                   { return 'WITHIN'; }
'XMLTYPE'                                  { return 'XMLTYPE'; }
'ZONE'                                     { return 'ZONE'; }

// Analytic / aggregate function clauses and interval fields
'IGNORE'                                   { return 'IGNORE'; }
'RESPECT'                                  { return 'RESPECT'; }
'OVERFLOW'                                  { return 'OVERFLOW'; }
'GROUPING'                                  { return 'GROUPING'; }
'SETS'                                      { return 'SETS'; }
'ESCAPE'                                    { return 'ESCAPE'; }
'YEAR'                                      { return 'YEAR'; }
'MONTH'                                     { return 'MONTH'; }
'DAY'                                       { return 'DAY'; }
'HOUR'                                      { return 'HOUR'; }
'MINUTE'                                    { return 'MINUTE'; }
'SECOND'                                    { return 'SECOND'; }

// Sampling, flashback and composite partitioning keywords
'BLOCK'                                     { return 'BLOCK'; }
'MOVE'                                      { return 'MOVE'; }
'SAMPLE'                                    {
                                              if (/^\s*(\(|BLOCK\b\s*\()/i.test(yy.lexer._input)) {
                                                return 'SAMPLE';
                                              }
                                              return 'REGULAR_IDENTIFIER';
                                            }
'SCN'                                       { return 'SCN'; }
'SEED'                                      { return 'SEED'; }
'SUBPARTITION'                              { return 'SUBPARTITION'; }
'SUBPARTITIONS'                             { return 'SUBPARTITIONS'; }
'VERSIONS'                                  {
                                              if (/^\s*BETWEEN\b/i.test(yy.lexer._input)) {
                                                return 'VERSIONS';
                                              }
                                              return 'REGULAR_IDENTIFIER';
                                            }

// PL/SQL keywords
'AUTONOMOUS_TRANSACTION'                   { return 'AUTONOMOUS_TRANSACTION'; }
'BODY'                                     { return 'BODY'; }
'BULK'                                     { return 'BULK'; }
'CLOSE'                                    { return 'CLOSE'; }
'COLLECT'                                  { return 'COLLECT'; }
'CONSTANT'                                 { return 'CONSTANT'; }
'CONTINUE'                                 { return 'CONTINUE'; }
'CURSOR'                                   { return 'PLSQL_CURSOR'; }
'DECLARE'                                  { return 'DECLARE'; }
'DETERMINISTIC'                            { return 'DETERMINISTIC'; }
'EDITIONABLE'                              { return 'EDITIONABLE'; }
'ELSIF'                                    { return 'ELSIF'; }
'EXCEPTION'                                { return 'EXCEPTION'; }
'EXECUTE'                                  { return 'EXECUTE'; }
'EXIT'                                     { return 'EXIT'; }
'FORALL'                                   { return 'FORALL'; }
'GOTO'                                     { return 'GOTO'; }
'IMMEDIATE'                                { return 'IMMEDIATE'; }
'INOUT'                                    { return 'INOUT'; }
'LOOP'                                     { return 'LOOP'; }
'NOCOPY'                                   { return 'NOCOPY'; }
'NONEDITIONABLE'                           { return 'NONEDITIONABLE'; }
'OPEN'                                     { return 'OPEN'; }
'OTHERS'                                   { return 'OTHERS'; }
'OUT'                                      { return 'OUT'; }
'PARALLEL_ENABLE'                          { return 'PARALLEL_ENABLE'; }
'PIPE'                                     { return 'PIPE'; }
'PIPELINED'                                { return 'PIPELINED'; }
'RAISE'                                    { return 'RAISE'; }
'RECORD'                                   { return 'RECORD'; }
'RESULT_CACHE'                             { return 'RESULT_CACHE'; }
'RETURN'                                   { return 'RETURN'; }
'REVERSE'                                  { return 'REVERSE'; }
'SUBTYPE'                                  { return 'SUBTYPE'; }
'WHILE'                                    { return 'WHILE'; }

// Additional PL/SQL keywords
'AFTER'                                    { return 'AFTER'; }
'BEFORE'                                   { return 'BEFORE'; }
'EACH'                                     { return 'EACH'; }
'FOLLOWS'                                  { return 'FOLLOWS'; }
'INDICES'                                  { return 'INDICES'; }
'INSTEAD'                                  { return 'INSTEAD'; }
'REF'                                      { return 'REF'; }
'ROLLBACK'                                 { return 'ROLLBACK'; }
'SAVEPOINT'                                { return 'SAVEPOINT'; }
'VARRAY'                                   { return 'VARRAY'; }

// --- UDFs ---
AVG\s*\(                                   { yy.lexer.unput('('); yytext = 'avg'; parser.addFunctionLocation(yylloc, yytext); return 'AVG'; }
CAST\s*\(                                  { yy.lexer.unput('('); yytext = 'cast'; parser.addFunctionLocation(yylloc, yytext); return 'CAST'; }
EXTRACT\s*\(                               { yy.lexer.unput('('); yytext = 'extract'; parser.addFunctionLocation(yylloc, yytext); return 'EXTRACT'; }
COUNT\s*\(                                 { yy.lexer.unput('('); yytext = 'count'; parser.addFunctionLocation(yylloc, yytext); return 'COUNT'; }
MAX\s*\(                                   { yy.lexer.unput('('); yytext = 'max'; parser.addFunctionLocation(yylloc, yytext); return 'MAX'; }
MIN\s*\(                                   { yy.lexer.unput('('); yytext = 'min'; parser.addFunctionLocation(yylloc, yytext); return 'MIN'; }
STDDEV_POP\s*\(                            { yy.lexer.unput('('); yytext = 'stddev_pop'; parser.addFunctionLocation(yylloc, yytext); return 'STDDEV_POP'; }
STDDEV_SAMP\s*\(                           { yy.lexer.unput('('); yytext = 'stddev_samp'; parser.addFunctionLocation(yylloc, yytext); return 'STDDEV_SAMP'; }
SUM\s*\(                                   { yy.lexer.unput('('); yytext = 'sum'; parser.addFunctionLocation(yylloc, yytext); return 'SUM'; }
VAR_POP\s*\(                               { yy.lexer.unput('('); yytext = 'var_pop'; parser.addFunctionLocation(yylloc, yytext); return 'VAR_POP'; }
VAR_SAMP\s*\(                              { yy.lexer.unput('('); yytext = 'var_samp'; parser.addFunctionLocation(yylloc, yytext); return 'VAR_SAMP'; }
VARIANCE\s*\(                              { yy.lexer.unput('('); yytext = 'variance'; parser.addFunctionLocation(yylloc, yytext); return 'VARIANCE'; }

// Analytical functions
CUME_DIST\s*\(                             { yy.lexer.unput('('); yytext = 'cume_dist'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
DENSE_RANK\s*\(                            { yy.lexer.unput('('); yytext = 'dense_rank'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
FIRST_VALUE\s*\(                           { yy.lexer.unput('('); yytext = 'first_value'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
LAG\s*\(                                   { yy.lexer.unput('('); yytext = 'lag'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
LAST_VALUE\s*\(                            { yy.lexer.unput('('); yytext = 'last_value'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
LEAD\s*\(                                  { yy.lexer.unput('('); yytext = 'lead'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
RANK\s*\(                                  { yy.lexer.unput('('); yytext = 'rank'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
ROW_NUMBER\s*\(                            { yy.lexer.unput('('); yytext = 'row_number'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
PERCENT_RANK\s*\(                          { yy.lexer.unput('('); yytext = 'percent_rank'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
NTILE\s*\(                                 { yy.lexer.unput('('); yytext = 'ntile'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }
LISTAGG\s*\(                               { yy.lexer.unput('('); yytext = 'listagg'; parser.addFunctionLocation(yylloc, yytext); return 'ANALYTIC'; }

[0-9]+[fFdD]                               { return 'UNSIGNED_INTEGER'; }
[0-9]+E[+-]?[0-9]+                         { const exponent = yytext.toUpperCase().indexOf('E'); yy.lexer.unput(yytext.substring(exponent + 1)); yytext = yytext.substring(0, exponent + 1); return 'UNSIGNED_INTEGER_E'; }
[0-9]+                                     { return 'UNSIGNED_INTEGER'; }
[0-9]+E                                    { return 'UNSIGNED_INTEGER_E'; }
[A-Za-z_][A-Za-z0-9_$#]*                   { return 'REGULAR_IDENTIFIER'; }

<hdfs>'\u2020'                             { parser.yy.cursorFound = true; return 'CURSOR'; }
<hdfs>'\u2021'                             { parser.yy.cursorFound = true; return 'PARTIAL_CURSOR'; }
<hdfs>\s+['"]                              { return 'HDFS_START_QUOTE'; }
<hdfs>[^'"\u2020\u2021]+                   { parser.addFileLocation(yylloc, yytext); return 'HDFS_PATH'; }
<hdfs>['"]                                 { this.popState(); return 'HDFS_END_QUOTE'; }
<hdfs><<EOF>>                              { return 'EOF'; }

// SQL*Plus substitution variables: &name, &1, &&name and &name. (terminated by a dot)
'&&'[A-Za-z_][A-Za-z0-9_]*                  { return 'VARIABLE_REFERENCE'; }
'&'[A-Za-z_][A-Za-z0-9_]*\.?                { return 'VARIABLE_REFERENCE'; }
'&'[0-9]+                                   { return 'VARIABLE_REFERENCE'; }
'||'                                       { return 'ARITHMETIC_OPERATOR'; }
'**'                                       { return 'ARITHMETIC_OPERATOR'; }

\(\+\)                                     { return 'OUTER_JOIN'; }
'('                                        { return '('; }
')'                                        { return ')'; }

'='                                        { return '='; }
'<'                                        { return '<'; }
'>'                                        { return '>'; }
'<='                                       { return 'COMPARISON_OPERATOR'; }
'>='                                       { return 'COMPARISON_OPERATOR'; }
'<>'                                       { return 'COMPARISON_OPERATOR'; }
'!='                                       { return 'COMPARISON_OPERATOR'; }
'^='                                       { return 'COMPARISON_OPERATOR'; }
'<=>'                                      { return 'COMPARISON_OPERATOR'; }
'<<'                                       { return '<<'; }
'>>'                                       { return '>>'; }

':='                                       { return ':='; }
'=>'                                       { return '=>'; }
'..'                                       { return '..'; }
':'[A-Za-z0-9_]+                           { return 'BIND_VARIABLE'; }
':'                                        { return ':'; }

'-'                                        { return '-'; }
'*'                                        { return '*'; }
'+'                                        { return 'ARITHMETIC_OPERATOR'; }
'/'                                        { return 'ARITHMETIC_OPERATOR'; }
'%TYPE'                                    { return 'PERCENT_TYPE'; }
'%ROWTYPE'                                 { return 'PERCENT_ROWTYPE'; }
'%FOUND'                                   { return 'CURSOR_ATTRIBUTE'; }
'%NOTFOUND'                                { return 'CURSOR_ATTRIBUTE'; }
'%ISOPEN'                                  { return 'CURSOR_ATTRIBUTE'; }
'%ROWCOUNT'                                { return 'CURSOR_ATTRIBUTE'; }
'%'                                        { return 'ARITHMETIC_OPERATOR'; }
'|'                                        { return 'ARITHMETIC_OPERATOR'; }
'^'                                        { return 'ARITHMETIC_OPERATOR'; }
'&'                                        { return 'ARITHMETIC_OPERATOR'; }

','                                        { return ','; }
'.'                                        { return '.'; }
';'                                        { return ';'; }
'~'                                        { return '~'; }
'!'                                        { return '!'; }
'['                                        { return '['; }
']'                                        { return ']'; }

\$\{[^}]*\}                                { return 'VARIABLE_REFERENCE'; }

// Oracle double-quoted identifiers
\"                                         { this.begin('backtickedValue'); return 'BACKTICK'; }
<backtickedValue>(?:["]{2}|[^"])+            {
                                             if (parser.handleQuotedValueWithCursor(this, yytext, yylloc, '"')) {
                                               return 'PARTIAL_VALUE';
                                             }
                                             return 'VALUE';
                                           }
<backtickedValue>\"                        { this.popState(); return 'BACKTICK'; }

// Oracle strings: single quotes with '' escape, N'...' and q'...' forms
[nN]?[qQ]\'\[[^\]]*\]\'                   { return 'Q_QUOTED_VALUE'; }
[nN]?[qQ]\'\{[^}]*\}\'                    { return 'Q_QUOTED_VALUE'; }
[nN]?[qQ]\'\([^)]*\)\'                    { return 'Q_QUOTED_VALUE'; }
[nN]?[qQ]\'[<][^>]*[>]\'                   { return 'Q_QUOTED_VALUE'; }
[nN]\'                                     { this.begin('singleQuotedValue'); return 'SINGLE_QUOTE'; }
\'                                         { this.begin('singleQuotedValue'); return 'SINGLE_QUOTE'; }
<singleQuotedValue>(?:[']{2}|[^'])+          {
                                             if (parser.handleQuotedValueWithCursor(this, yytext, yylloc, '\'')) {
                                               return 'PARTIAL_VALUE';
                                             }
                                             return 'VALUE';
                                           }
<singleQuotedValue>\'                      { this.popState(); return 'SINGLE_QUOTE'; }

<<EOF>>                                    { return 'EOF'; }

.                                          { /* To prevent console logging of unknown chars */ }
<between>.                                 { }
<hdfs>.                                    { }
<singleQuotedValue>.                       { }
<backtickedValue>.                         { }
