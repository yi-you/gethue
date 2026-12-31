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

OptionalSelectConditions
 : OptionalWhereClause OptionalGroupByClause OptionalHavingClause OptionalOrderByClause OptionalLimitClause OptionalForUpdateClause
   {
     var keywords = parser.getKeywordsForOptionalsLR(
       [$1, $2, $3, $4, $5, $6],
       [{ value: 'WHERE', weight: 7 }, { value: 'GROUP BY', weight: 6 }, { value: 'HAVING', weight: 5 }, { value: 'ORDER BY', weight: 4 }, { value: 'FETCH', weight: 3 }, { value: 'FOR UPDATE', weight: 2 }],
       [true, true, true, true, true, true]);

     if (keywords.length > 0) {
       $$ = { suggestKeywords: keywords, empty: !$1 && !$2 && !$3 && !$4 && !$5 && !$6 };
     } else {
       $$ = {};
     }

     $$.whereClauseLocation = $1 ? @1 : undefined;
     $$.limitClausePreceding = parser.firstDefined($4, @4, $3, @3, $2, @2, $1, @1);
     $$.limitClauseLocation = $5 ? @5 : undefined;

     if (!$1 && !$2 && !$3 && !$4 && !$5 && !$6) {
       $$.suggestFilters = { prefix: 'WHERE', tablePrimaries: parser.yy.latestTablePrimaries.concat() };
     }
     if (!$2 && !$3 && !$4 && !$5 && !$6) {
       $$.suggestGroupBys = { prefix: 'GROUP BY', tablePrimaries: parser.yy.latestTablePrimaries.concat() };
     }
     if (!$4 && !$5 && !$6) {
       $$.suggestOrderBys = { prefix: 'ORDER BY', tablePrimaries: parser.yy.latestTablePrimaries.concat() };
     }
   }
 ;

OptionalNocycle
 :
 | 'NOCYCLE'
 ;

StartWithClause
 : 'START' 'WITH' ValueExpression
 ;

ConnectByClause
 : 'CONNECT' 'BY' OptionalNocycle ValueExpression
 ;

OptionalGroupByClause
 : StartWithClause
 | ConnectByClause
 | StartWithClause ConnectByClause
 | ConnectByClause StartWithClause
 | StartWithClause GroupByClause
 | StartWithClause ConnectByClause GroupByClause
 | ConnectByClause GroupByClause
 | ConnectByClause StartWithClause GroupByClause
 ;

HierarchicalClause_EDIT
 : 'START' 'CURSOR'
   {
     parser.suggestKeywords(['WITH']);
   }
 | 'START' 'WITH' 'CURSOR'
   {
     parser.valueExpressionSuggest();
   }
 | 'START' 'WITH' ValueExpression_EDIT
   {
     parser.suggestKeywords((parser.yy.result.suggestKeywords || []).concat(['CONNECT BY']));
   }
 | StartWithClause 'CURSOR'
   {
     parser.suggestKeywords(['CONNECT BY', 'ORDER BY', 'FETCH']);
   }
 | ConnectByClause 'CURSOR'
   {
     parser.suggestKeywords(['START WITH', 'ORDER BY', 'FETCH']);
   }
 | StartWithClause ConnectByClause 'CURSOR'
   {
     parser.suggestKeywords(['ORDER BY', 'FETCH']);
   }
 | StartWithClause ConnectByClause_EDIT
 | ConnectByClause_EDIT
 ;

ConnectByClause_EDIT
 : 'CONNECT' 'CURSOR'
   {
     parser.suggestKeywords(['BY']);
   }
 | 'CONNECT' 'BY' 'CURSOR'
   {
     parser.valueExpressionSuggest();
     parser.suggestKeywords((parser.yy.result.suggestKeywords || []).concat(['NOCYCLE']));
   }
 | 'CONNECT' 'BY' 'NOCYCLE' 'CURSOR'
   {
     parser.valueExpressionSuggest();
   }
 | 'CONNECT' 'BY' OptionalNocycle ValueExpression_EDIT
   {
     parser.suggestKeywords((parser.yy.result.suggestKeywords || []).concat(['START WITH']));
   }
 ;

OptionalForUpdateClause
 :
 | ForUpdateClause
 ;

ForUpdateClause
 : 'FOR' 'UPDATE'
 | 'FOR' 'UPDATE' 'OF' ColumnReferenceList
 | 'FOR' 'UPDATE' 'NOWAIT'
 | 'FOR' 'UPDATE' 'OF' ColumnReferenceList 'NOWAIT'
 | 'FOR' 'UPDATE' 'WAIT' UnsignedNumericLiteral
 | 'FOR' 'UPDATE' 'OF' ColumnReferenceList 'WAIT' UnsignedNumericLiteral
 | 'FOR' 'UPDATE' 'SKIP' 'LOCKED'
 | 'FOR' 'UPDATE' 'OF' ColumnReferenceList 'SKIP' 'LOCKED'
 ;

ForUpdateClause_EDIT
 : 'FOR' 'CURSOR'
   {
     parser.suggestKeywords(['UPDATE']);
   }
 | 'FOR' 'UPDATE' 'CURSOR'
   {
     parser.suggestKeywords(['OF', 'NOWAIT', 'WAIT', 'SKIP LOCKED']);
   }
 | 'FOR' 'UPDATE' 'OF' 'CURSOR'
   {
     parser.suggestColumns();
   }
 | 'FOR' 'UPDATE' 'WAIT' 'CURSOR'
   {
     parser.suggestKeywords(['10']);
   }
 | 'FOR' 'UPDATE' 'SKIP' 'CURSOR'
   {
     parser.suggestKeywords(['LOCKED']);
   }
 | 'FOR' 'UPDATE' 'OF' ColumnReferenceList 'SKIP' 'CURSOR'
   {
     parser.suggestKeywords(['LOCKED']);
   }
 ;

OptionalSelectConditions_EDIT
 : WhereClause_EDIT OptionalGroupByClause OptionalHavingClause OptionalOrderByClause OptionalLimitClause OptionalForUpdateClause
   {
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.source = 'where';
     }
   }
 | OptionalWhereClause HierarchicalClause_EDIT OptionalGroupByClause OptionalHavingClause OptionalOrderByClause OptionalLimitClause OptionalForUpdateClause
   {
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.source = 'where';
     }
   }
 | OptionalWhereClause GroupByClause_EDIT OptionalHavingClause OptionalOrderByClause OptionalLimitClause OptionalForUpdateClause
   {
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.source = 'group by';
     }
   }
 | OptionalWhereClause OptionalGroupByClause HavingClause_EDIT OptionalOrderByClause OptionalLimitClause OptionalForUpdateClause
 | OptionalWhereClause OptionalGroupByClause OptionalHavingClause OrderByClause_EDIT OptionalLimitClause OptionalForUpdateClause
   {
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.source = 'order by';
     }
   }
 | OptionalWhereClause OptionalGroupByClause OptionalHavingClause OptionalOrderByClause LimitClause_EDIT OptionalForUpdateClause
 | OptionalWhereClause OptionalGroupByClause OptionalHavingClause OptionalOrderByClause OptionalLimitClause ForUpdateClause_EDIT
 ;

OptionalSelectConditions_EDIT
 : WhereClause 'CURSOR' OptionalGroupByClause OptionalHavingClause OptionalOrderByClause OptionalLimitClause OptionalForUpdateClause
   {
     var keywords = parser.getKeywordsForOptionalsLR(
       [$3, $4, $5, $6, $7],
       [{ value: 'GROUP BY', weight: 8 }, { value: 'HAVING', weight: 7 }, { value: 'ORDER BY', weight: 5 }, { value: 'FETCH', weight: 3 }, { value: 'FOR UPDATE', weight: 2 }],
       [true, true, true, true, true]);
     if ($1.suggestKeywords) {
       keywords = keywords.concat(parser.createWeightedKeywords($1.suggestKeywords, 1));
     }
     $$ = parser.getValueExpressionKeywords($1, keywords);
     $$.cursorAtEnd = !$3 && !$4 && !$5 && !$6 && !$7;
     if ($1.columnReference) {
       $$.columnReference = $1.columnReference;
     }
     if (!$3) {
       parser.suggestGroupBys({ prefix: 'GROUP BY', tablePrimaries: parser.yy.latestTablePrimaries.concat() });
     }
     if (!$3 && !$4 && !$5) {
       parser.suggestOrderBys({ prefix: 'ORDER BY', tablePrimaries: parser.yy.latestTablePrimaries.concat() });
     }
     $$.whereClauseLocation = $1 ? @1 : undefined;
     $$.limitClausePreceding = parser.firstDefined($5, @5, $4, @4, $3, @3, $1, @1);
     $$.limitClauseLocation = $6 ? @6 : undefined;
   }
 | OptionalWhereClause GroupByClause 'CURSOR' OptionalHavingClause OptionalOrderByClause OptionalLimitClause OptionalForUpdateClause
   {
     var keywords = parser.getKeywordsForOptionalsLR(
       [$4, $5, $6, $7],
       [{ value: 'HAVING', weight: 7 }, { value: 'ORDER BY', weight: 5 }, { value: 'FETCH', weight: 3 }, { value: 'FOR UPDATE', weight: 2 }],
       [true, true, true, true]);
     if ($2.suggestKeywords) {
       keywords = keywords.concat(parser.createWeightedKeywords($2.suggestKeywords, 8));
     }
     if ($2.valueExpression) {
       $$ = parser.getValueExpressionKeywords($2.valueExpression, keywords);
       if ($2.valueExpression.columnReference) {
         $$.columnReference = $2.valueExpression.columnReference;
       }
     } else {
       $$ = { suggestKeywords: keywords };
     }
     $$.cursorAtEnd = !$4 && !$5 && !$6 && !$7;
     if (!$4 && !$5) {
       parser.suggestOrderBys({ prefix: 'ORDER BY', tablePrimaries: parser.yy.latestTablePrimaries.concat() });
     }
     $$.whereClauseLocation = $1 ? @1 : undefined;
     $$.limitClausePreceding = parser.firstDefined($5, @5, $4, @4, $2, @2, $1, @1);
     $$.limitClauseLocation = $6 ? @6 : undefined;
   }
 | OptionalWhereClause OptionalGroupByClause HavingClause 'CURSOR' OptionalOrderByClause OptionalLimitClause OptionalForUpdateClause
   {
     var keywords = parser.getKeywordsForOptionalsLR(
       [$5, $6, $7],
       [{ value: 'ORDER BY', weight: 5 }, { value: 'FETCH', weight: 3 }, { value: 'FOR UPDATE', weight: 2 }],
       [true, true, true]);
     $$ = { suggestKeywords: keywords, cursorAtEnd: !$5 && !$6 && !$7 };
     if (!$5) {
       parser.suggestOrderBys({ prefix: 'ORDER BY', tablePrimaries: parser.yy.latestTablePrimaries.concat() });
     }
     $$.whereClauseLocation = $1 ? @1 : undefined;
     $$.limitClausePreceding = parser.firstDefined($5, @5, $3, @3, $2, @2, $1, @1);
     $$.limitClauseLocation = $6 ? @6 : undefined;
   }
 | OptionalWhereClause OptionalGroupByClause OptionalHavingClause OrderByClause 'CURSOR' OptionalLimitClause OptionalForUpdateClause
   {
     var keywords = parser.getKeywordsForOptionalsLR(
       [$6, $7],
       [{ value: 'FETCH', weight: 3 }, { value: 'FOR UPDATE', weight: 2 }],
       [true, true]);
     if ($4.suggestKeywords) {
       keywords = keywords.concat(parser.createWeightedKeywords($4.suggestKeywords, 4));
     }
     $$ = { suggestKeywords: keywords, cursorAtEnd: !$6 && !$7 };
     $$.whereClauseLocation = $1 ? @1 : undefined;
     $$.limitClausePreceding = parser.firstDefined($4, @4);
     $$.limitClauseLocation = $6 ? @6 : undefined;
   }
 | OptionalWhereClause OptionalGroupByClause OptionalHavingClause OptionalOrderByClause LimitClause 'CURSOR' OptionalForUpdateClause
   {
     $$ = { suggestKeywords: [], cursorAtEnd: true };
     $$.whereClauseLocation = $1 ? @1 : undefined;
     $$.limitClausePreceding = parser.firstDefined($4, @4, $3, @3, $2, @2, $1, @1);
     $$.limitClauseLocation = @5;
   }
 | OptionalWhereClause OptionalGroupByClause OptionalHavingClause OptionalOrderByClause OptionalLimitClause ForUpdateClause 'CURSOR'
   {
     $$ = { suggestKeywords: [], cursorAtEnd: true };
     $$.whereClauseLocation = $1 ? @1 : undefined;
     $$.limitClausePreceding = parser.firstDefined($4, @4, $3, @3, $2, @2, $1, @1);
     $$.limitClauseLocation = $5 ? @5 : undefined;
   }
 ;
