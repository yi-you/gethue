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
 | ValueExpression 'ON' 'OVERFLOW' 'TRUNCATE'
   {
     $$ = $1;
   }
 | ValueExpression NullTreatment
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
 | 'INTERVAL' SingleQuotedValue IntervalField
   {
     $$ = { types: [ 'T' ] };
   }
 | 'INTERVAL' SingleQuotedValue IntervalField 'TO' IntervalField
   {
     $$ = { types: [ 'T' ] };
   }
 | 'EXTRACT' '(' IntervalField 'FROM' ValueExpression ')'
   {
     $$ = { types: [ 'NUMBER' ] };
   }
 ;

NullTreatment
 : 'IGNORE' 'NULLS'
 | 'RESPECT' 'NULLS'
 ;

IntervalField
 : 'YEAR'
 | 'MONTH'
 | 'DAY'
 | 'HOUR'
 | 'MINUTE'
 | 'SECOND'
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
 | ValueExpression 'KEEP' '(' DenseRankClause 'CURSOR' RightParenthesisOrError
   {
     parser.suggestKeywords([ 'ORDER BY' ]);
     $$ = { types: [ 'T' ] };
   }
 | ValueExpression 'KEEP' '(' DenseRankClause OrderByClause_EDIT RightParenthesisOrError
   {
     delete parser.yy.result.suggestKeywords;
     delete parser.yy.result.suggestAnalyticFunctions;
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
 | ValueExpression NullTreatment 'CURSOR'
   {
     $$ = { types: [ 'T' ] };
   }
 | ValueExpression 'ON' 'CURSOR'
   {
     parser.suggestKeywords(['OVERFLOW TRUNCATE']);
     $$ = { types: [ 'T' ] };
   }
 | ValueExpression 'ON' 'OVERFLOW' 'CURSOR'
   {
     parser.suggestKeywords(['TRUNCATE']);
     $$ = { types: [ 'T' ] };
   }
 | 'EXTRACT' '(' IntervalField 'FROM' ValueExpression_EDIT RightParenthesisOrError
   {
     $$ = { types: [ 'NUMBER' ] };
   }
 | 'EXTRACT' '(' IntervalField 'FROM' 'CURSOR' RightParenthesisOrError
   {
     parser.valueExpressionSuggest();
     $$ = { types: [ 'NUMBER' ] };
   }
 | ValueExpression AnyAllQuantifier 'CURSOR'
   {
     parser.valueExpressionSuggest();
     parser.suggestKeywords((parser.yy.result.suggestKeywords || []).concat([ 'SELECT' ]));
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

// Analytic functions with a null treatment between the arguments and the OVER clause,
// as well as aggregates that take their ORDER BY in a WITHIN GROUP clause (e.g. LISTAGG).
UserDefinedFunction
 : AnalyticFunction
 | AnalyticFunction NullTreatment OverClause
   {
     $$ = $1;
   }
 | AnalyticFunction 'WITHIN' 'GROUP' '(' OrderByClause ')'
   {
     $$ = $1;
   }
 ;

UserDefinedFunction_EDIT
 : AnalyticFunction NullTreatment 'CURSOR'
   {
     parser.suggestKeywords(['OVER']);
     $$ = $1;
   }
 | AnalyticFunction 'WITHIN' 'CURSOR'
   {
     parser.suggestKeywords(['GROUP']);
     $$ = $1;
   }
 | AnalyticFunction 'WITHIN' 'GROUP' '(' 'CURSOR' RightParenthesisOrError
   {
     parser.suggestKeywords(['ORDER BY']);
     $$ = $1;
   }
 | AnalyticFunction 'WITHIN' 'GROUP' '(' OrderByClause_EDIT RightParenthesisOrError
   {
     $$ = $1;
   }
 ;

// Aggregate / analytic functions taking DISTINCT, e.g. LISTAGG(DISTINCT x, ',')
AnalyticFunction
 : 'ANALYTIC' '(' 'DISTINCT' UdfArgumentList ')'
   {
     parser.addFunctionArgumentLocations($1, $4.expressions);
     $$ = {
       function: $1,
       expression: $4.expressions[$4.expressions.length - 1].expression,
       types: ['UDFREF']
     }
   }
 ;

AnalyticFunction_EDIT
 : 'ANALYTIC' '(' 'DISTINCT' UdfArgumentList_EDIT RightParenthesisOrError
   {
     parser.addFunctionArgumentLocations($1, $4.expressions);
     parser.applyArgumentTypesToSuggestions($1, $4.activePosition);
     $$ = { function: $1, types: ['UDFREF'] };
   }
 ;

// GROUP BY GROUPING SETS ((a), (b), ())
GroupByColumnList
 : 'GROUPING' 'SETS' '(' ColumnGroupingSets ')'
   {
     $$ = { types: [ 'T' ] };
   }
 ;

GroupByColumnList_EDIT
 : 'GROUPING' 'CURSOR'
   {
     parser.suggestKeywords(['SETS']);
   }
 | 'GROUPING' 'SETS' 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'GROUPING' 'SETS' '(' ColumnGroupingSets_EDIT RightParenthesisOrError
   {
     $$ = { types: [ 'T' ] };
   }
 ;

// LIKE ... ESCAPE
LikeRightPart
 : 'LIKE' ValueExpression 'ESCAPE' ValueExpression
   {
     $$ = { suggestKeywords: ['NOT'] }
     parser.extractExpressionText($$, $1, $2, $3, $4);
   }
 ;

LikeRightPart_EDIT
 : 'LIKE' ValueExpression 'ESCAPE' ValueExpression_EDIT
 | 'LIKE' ValueExpression 'ESCAPE' PartialBacktickedOrCursor
 ;

// Multi-column expressions: (x, y) = (1, 2), (x, y) IN (SELECT ...), (x, y) IN ((1, 2), (3, 4))
ValueExpression
 : ParenthesizedValueExpressionList MultiColumnRightPart
   {
     $$ = { types: [ 'BOOLEAN' ] };
   }
 ;

MultiColumnRightPart
 : '=' '(' ParenthesizedValueExpressionList ')'
 | 'IN' '(' TableSubQueryInner ')'
 | 'NOT' 'IN' '(' TableSubQueryInner ')'
 | 'IN' '(' MultiColumnInValueList ')'
 | 'NOT' 'IN' '(' MultiColumnInValueList ')'
 ;

MultiColumnInValueList
 : ParenthesizedValueExpressionList
 | MultiColumnInValueList ',' ParenthesizedValueExpressionList
 ;

// Shared by the multi-column expressions and PIVOT IN ( ...) so the parser has a single
// reduction for "(expr, expr)".
ParenthesizedValueExpressionList
 : '(' ValueExpression ',' ValueExpressionList ')'
 ;
