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

GeneralLiteral
 : 'Q_QUOTED_VALUE'
   {
     $$ = { types: [ 'STRING' ] };
   }
 ;

NonParenthesizedValueExpressionPrimary
 : 'BIND_VARIABLE'
   {
     $$ = { types: [ 'T' ] };
   }
 ;

ValueExpression
 : 'PRIOR' ValueExpression
   {
     $$ = $2;
     parser.extractExpressionText($$, $1, $2);
   }
 | 'CONNECT_BY_ROOT' ValueExpression
   {
     $$ = $2;
     parser.extractExpressionText($$, $1, $2);
   }
 | ValueExpression 'OUTER_JOIN'
   {
     $$ = $1;
     parser.extractExpressionText($$, $1, '(+)');
   }
 | '(' TableSubQueryInner ')'
   {
     $$ = { types: [ 'T' ] };
   }
 | 'DATE' SingleQuotedValue
   {
     $$ = { types: [ 'DATE' ], text: 'DATE' };
   }
 | 'TIMESTAMP' SingleQuotedValue
   {
     $$ = { types: [ 'TIMESTAMP' ], text: 'TIMESTAMP' };
   }
 | ValueExpression 'KEEP' '(' DenseRankClause OrderByClause ')'
   {
     $$ = $1;
   }
 | ValueExpression 'WITHIN' 'GROUP' '(' OrderByClause ')'
   {
     $$ = $1;
   }
 | ValueExpression AnyAllQuantifier '(' TableSubQueryInner ')'
   {
     $$ = { types: [ 'BOOLEAN' ] };
   }
 | ValueExpression AnyAllQuantifier '(' ValueExpressionList ')'
   {
     $$ = { types: [ 'BOOLEAN' ] };
   }
 ;

ValueExpression_EDIT
 : '(' TableSubQueryInner_EDIT RightParenthesisOrError
   {
     $$ = { types: [ 'T' ] };
   }
 | 'PRIOR' 'CURSOR'
   {
     parser.valueExpressionSuggest();
     $$ = { types: [ 'T' ], typeSet: true };
   }
 | 'CONNECT_BY_ROOT' 'CURSOR'
   {
     parser.valueExpressionSuggest();
     $$ = { types: [ 'T' ], typeSet: true };
   }
 | ValueExpression 'KEEP' '(' 'CURSOR' RightParenthesisOrError
   {
     parser.suggestKeywords([ 'DENSE_RANK' ]);
     $$ = { types: [ 'T' ] };
   }
 | ValueExpression 'KEEP' '(' 'DENSE_RANK' 'CURSOR' RightParenthesisOrError
   {
     parser.suggestKeywords([ 'FIRST', 'LAST' ]);
     $$ = { types: [ 'T' ] };
   }
 | ValueExpression 'WITHIN' 'GROUP' '(' 'CURSOR' RightParenthesisOrError
   {
     parser.suggestKeywords([ 'ORDER BY' ]);
     $$ = { types: [ 'T' ] };
   }
 | ValueExpression 'WITHIN' 'GROUP' '(' OrderByClause_EDIT RightParenthesisOrError
   {
     $$ = { types: [ 'T' ] };
   }
 | ValueExpression AnyAllQuantifier 'CURSOR'
   {
     parser.suggestKeywords([ 'SELECT' ]);
     parser.valueExpressionSuggest();
     $$ = { types: [ 'BOOLEAN' ] };
   }
 ;

DenseRankClause
 : 'DENSE_RANK' 'FIRST'
 | 'DENSE_RANK' 'LAST'
 ;

AnyAllQuantifier
 : '=' 'ANY'
 | '=' 'ALL'
 | 'COMPARISON_OPERATOR' 'ANY'
 | 'COMPARISON_OPERATOR' 'ALL'
 | '<' 'ANY'
 | '<' 'ALL'
 | '>' 'ANY'
 | '>' 'ALL'
 ;
