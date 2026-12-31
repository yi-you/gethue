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

DataManipulation
 : InsertStatement
 ;

DataManipulation_EDIT
 : InsertStatement_EDIT
 ;

InsertStatement
 : InsertValuesStatement
 | InsertSelectStatement
 | InsertAllStatement
 | CommonTableExpression InsertSelectStatement
 ;

InsertStatement_EDIT
 : InsertValuesStatement_EDIT
 | InsertSelectStatement_EDIT
 | InsertAllStatement_EDIT
 | CommonTableExpression_EDIT InsertSelectStatement
   {
     parser.addCommonTableExpressions($1);
   }
 | CommonTableExpression InsertSelectStatement_EDIT
   {
     parser.addCommonTableExpressions($1);
   }
 ;

InsertValuesStatement
 : 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList 'VALUES' InsertValuesList OptionalReturningClause
   {
     $4.owner = 'insert';
     parser.addTablePrimary($4);
   }
 ;

InsertValuesStatement_EDIT
 : 'INSERT' 'CURSOR'
   {
     parser.suggestKeywords(['INTO']);
   }
 | 'INSERT' 'INTO' OptionalTable 'CURSOR'
   {
     if (!$3) {
       parser.suggestKeywords(['TABLE']);
     }
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier_EDIT OptionalParenthesizedColumnList 'VALUES' InsertValuesList
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier 'CURSOR' OptionalParenthesizedColumnList
   {
     parser.suggestKeywords(['(', 'SELECT', 'VALUES', 'WITH']);
   }
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier ParenthesizedColumnList 'CURSOR'
   {
     parser.suggestKeywords(['SELECT', 'VALUES', 'WITH']);
   }
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList_EDIT 'VALUES' InsertValuesList
   {
     $4.owner = 'insert';
     parser.addTablePrimary($4);
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.owner = 'insert';
     }
   }
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList 'VALUES' 'CURSOR' InsertValuesList OptionalReturningClause
   {
     parser.suggestKeywords(['(']);
   }
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList 'VALUES' 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList 'VALUES' InsertValuesList 'CURSOR' OptionalReturningClause
   {
     parser.suggestKeywords(['RETURNING']);
   }
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList 'VALUES' InsertValuesList_EDIT OptionalReturningClause
   {
     $4.owner = 'insert';
     parser.addTablePrimary($4);
   }
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList 'VALUES' InsertValuesList 'RETURNING' ReturningClauseBody_EDIT
   {
     $4.owner = 'insert';
     parser.addTablePrimary($4);
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.owner = 'insert';
     }
   }
 ;

InsertSelectStatement
 : 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList QuerySpecification OptionalReturningClause
   {
     $4.owner = 'insert';
     parser.addTablePrimary($4);
   }
 ;

InsertSelectStatement_EDIT
 : 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier_EDIT OptionalParenthesizedColumnList QuerySpecification
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList_EDIT QuerySpecification
   {
     $4.owner = 'insert';
     parser.addTablePrimary($4);
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.owner = 'insert';
     }
   }
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList QuerySpecification_EDIT
 | 'INSERT' 'INTO' OptionalTable SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList QuerySpecification 'RETURNING' ReturningClauseBody_EDIT
   {
     $4.owner = 'insert';
     parser.addTablePrimary($4);
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.owner = 'insert';
     }
   }
 ;

InsertAllStatement
 : 'INSERT' 'ALL' InsertAllIntoClauseList QuerySpecification
 | 'INSERT' 'FIRST' InsertAllIntoClauseList QuerySpecification
 | 'INSERT' 'ALL' InsertAllWhenClauseList QuerySpecification
 | 'INSERT' 'FIRST' InsertAllWhenClauseList QuerySpecification
 ;

InsertAllStatement_EDIT
 : 'INSERT' 'ALL' 'CURSOR'
   {
     parser.suggestKeywords(['INTO', 'WHEN']);
   }
 | 'INSERT' 'FIRST' 'CURSOR'
   {
     parser.suggestKeywords(['INTO', 'WHEN']);
   }
 | 'INSERT' 'ALL' InsertAllIntoClauseList_EDIT QuerySpecification
 | 'INSERT' 'FIRST' InsertAllIntoClauseList_EDIT QuerySpecification
 | 'INSERT' 'ALL' InsertAllIntoClauseList_EDIT
 | 'INSERT' 'FIRST' InsertAllIntoClauseList_EDIT
 | 'INSERT' 'ALL' InsertAllIntoClauseList QuerySpecification_EDIT
 | 'INSERT' 'FIRST' InsertAllIntoClauseList QuerySpecification_EDIT
 | 'INSERT' 'ALL' InsertAllWhenClauseList_EDIT QuerySpecification
 | 'INSERT' 'FIRST' InsertAllWhenClauseList_EDIT QuerySpecification
 | 'INSERT' 'ALL' InsertAllWhenClauseList_EDIT
 | 'INSERT' 'FIRST' InsertAllWhenClauseList_EDIT
 ;

InsertAllIntoClauseList
 : InsertAllIntoClause
 | InsertAllIntoClauseList InsertAllIntoClause
 ;

InsertAllIntoClauseList_EDIT
 : InsertAllIntoClause_EDIT
 | InsertAllIntoClause_EDIT InsertAllIntoClauseList
 | InsertAllIntoClauseList InsertAllIntoClause_EDIT
 ;

InsertAllIntoClause
 : 'INTO' SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList 'VALUES' '(' InValueList ')'
   {
     $2.owner = 'insert';
     parser.addTablePrimary($2);
   }
 ;

InsertAllIntoClause_EDIT
 : 'INTO' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'INTO' SchemaQualifiedTableIdentifier_EDIT OptionalParenthesizedColumnList 'VALUES' '(' InValueList ')'
 | 'INTO' SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList_EDIT 'VALUES' '(' InValueList ')'
   {
     $2.owner = 'insert';
     parser.addTablePrimary($2);
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.owner = 'insert';
     }
   }
 | 'INTO' SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList 'VALUES' ParenthesizedRowValuesList_EDIT
   {
     $2.owner = 'insert';
     parser.addTablePrimary($2);
   }
 ;

InsertAllWhenClauseList
 : InsertAllWhenClause
 | InsertAllWhenClauseList InsertAllWhenClause
 ;

InsertAllWhenClauseList_EDIT
 : InsertAllWhenClause_EDIT
 | InsertAllWhenClause_EDIT InsertAllWhenClauseList
 | InsertAllWhenClauseList InsertAllWhenClause_EDIT
 ;

InsertAllWhenClause
 : 'WHEN' ValueExpression 'THEN' InsertAllIntoClauseList OptionalInsertAllElseClause
 ;

InsertAllWhenClause_EDIT
 : 'WHEN' 'CURSOR'
   {
     parser.valueExpressionSuggest();
   }
 | 'WHEN' ValueExpression_EDIT 'THEN' InsertAllIntoClauseList
 | 'WHEN' ValueExpression 'CURSOR' InsertAllIntoClauseList
   {
     parser.suggestKeywords(['THEN']);
   }
 | 'WHEN' ValueExpression 'THEN' 'CURSOR' InsertAllIntoClauseList
   {
     parser.suggestKeywords(['INTO']);
   }
 | 'WHEN' ValueExpression 'THEN' 'CURSOR'
   {
     parser.suggestKeywords(['INTO']);
   }
 | 'WHEN' ValueExpression 'THEN' InsertAllIntoClauseList_EDIT
 | 'WHEN' ValueExpression 'THEN' InsertAllIntoClauseList 'CURSOR' OptionalInsertAllElseClause
   {
     parser.suggestKeywords(['ELSE', 'INTO', 'SELECT', 'WHEN']);
   }
 | 'WHEN' ValueExpression 'THEN' InsertAllIntoClauseList 'ELSE' 'CURSOR' InsertAllIntoClauseList
   {
     parser.suggestKeywords(['INTO']);
   }
 | 'WHEN' ValueExpression 'THEN' InsertAllIntoClauseList 'ELSE' 'CURSOR'
   {
     parser.suggestKeywords(['INTO']);
   }
 | 'WHEN' 'CURSOR' 'THEN' InsertAllIntoClauseList
   {
     parser.valueExpressionSuggest();
   }
 ;

OptionalInsertAllElseClause
 :
 | 'ELSE' InsertAllIntoClauseList
 ;

OptionalTable
 :
 | 'TABLE'
 ;

InsertValuesList
 : ParenthesizedRowValuesList
 | InsertValuesList ',' ParenthesizedRowValuesList
 ;

InsertValuesList_EDIT
 : ParenthesizedRowValuesList_EDIT
 | InsertValuesList ',' ParenthesizedRowValuesList_EDIT
 ;

ParenthesizedRowValuesList
 : '(' InValueList ')'
 ;

ParenthesizedRowValuesList_EDIT
 : '(' AnyCursor RightParenthesisOrError
   {
     parser.valueExpressionSuggest();
   }
 | '(' InValueList ',' AnyCursor RightParenthesisOrError
   {
     parser.valueExpressionSuggest();
   }
 ;
