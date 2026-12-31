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
 : MergeStatement
 ;

DataManipulation_EDIT
 : MergeStatement_EDIT
 ;

MergeStatement
 : 'MERGE' 'INTO' TargetTable 'USING' TableReference 'ON' ValueExpression MergeWhenClauseList
 ;

MergeWhenClauseList
 : MergeWhenClause
 | MergeWhenClauseList MergeWhenClause
 ;

MergeWhenClause
 : 'WHEN' 'MATCHED' 'THEN' MergeMatchedAction OptionalWhereClause OptionalMergeDeleteWhere
 | 'WHEN' 'MATCHED' 'BY' RegularOrBacktickedIdentifier 'THEN' MergeMatchedAction OptionalWhereClause OptionalMergeDeleteWhere
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' MergeNotMatchedAction OptionalWhereClause
 | 'WHEN' 'NOT' 'MATCHED' 'BY' RegularOrBacktickedIdentifier 'THEN' MergeNotMatchedAction OptionalWhereClause
 ;

OptionalMergeDeleteWhere
 :
 | 'DELETE' WhereClause
 ;

MergeMatchedAction
 : 'UPDATE' 'SET' SetClauseList
 | 'DELETE'
 ;

MergeNotMatchedAction
 : 'INSERT' OptionalParenthesizedColumnList 'VALUES' '(' InValueList ')'
 ;

MergeStatement_EDIT
 : 'MERGE' 'CURSOR'
   {
     parser.suggestKeywords(['INTO']);
   }
 | 'MERGE' 'INTO' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'MERGE' 'INTO' TargetTable_EDIT 'USING' TableReference 'ON' ValueExpression MergeWhenClauseList
 | 'MERGE' 'INTO' TargetTable 'CURSOR'
   {
     parser.suggestKeywords(['USING']);
   }
 | 'MERGE' 'INTO' TargetTable 'USING' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'MERGE' 'INTO' TargetTable 'USING' TableReference_EDIT 'ON' ValueExpression MergeWhenClauseList
 | 'MERGE' 'INTO' TargetTable 'USING' TableReference 'CURSOR'
   {
     parser.suggestKeywords(['ON']);
   }
 | 'MERGE' 'INTO' TargetTable 'USING' TableReference 'ON' 'CURSOR'
   {
     parser.valueExpressionSuggest();
   }
 | 'MERGE' 'INTO' TargetTable 'USING' TableReference 'ON' ValueExpression 'CURSOR'
   {
     parser.suggestKeywords(['WHEN']);
   }
 | 'MERGE' 'INTO' TargetTable 'USING' TableReference 'ON' ValueExpression_EDIT MergeWhenClauseList
 | 'MERGE' 'INTO' TargetTable 'USING' TableReference 'ON' ValueExpression 'CURSOR' MergeWhenClauseList
   {
     parser.suggestKeywords(['WHEN']);
   }
 | 'MERGE' 'INTO' TargetTable 'USING' TableReference 'ON' ValueExpression MergeWhenClauseList_EDIT
 | 'MERGE' 'INTO' TargetTable 'USING' TableReference 'ON' ValueExpression MergeWhenClauseList 'CURSOR'
   {
     parser.suggestKeywords(['WHEN']);
   }
 ;

MergeWhenClauseList_EDIT
 : MergeWhenClause_EDIT
 | MergeWhenClause_EDIT MergeWhenClauseList
 | MergeWhenClauseList MergeWhenClause_EDIT
 ;

MergeWhenClause_EDIT
 : 'WHEN' 'CURSOR'
   {
     parser.suggestKeywords(['MATCHED', 'NOT MATCHED']);
   }
 | 'WHEN' 'MATCHED' 'CURSOR'
   {
     parser.suggestKeywords(['THEN']);
   }
 | 'WHEN' 'MATCHED' 'THEN' 'CURSOR'
   {
     parser.suggestKeywords(['UPDATE', 'DELETE']);
   }
 | 'WHEN' 'MATCHED' 'THEN' 'UPDATE' 'CURSOR'
   {
     parser.suggestKeywords(['SET']);
   }
 | 'WHEN' 'MATCHED' 'THEN' 'UPDATE' 'SET' SetClauseList_EDIT
 | 'WHEN' 'MATCHED' 'THEN' 'UPDATE' 'SET' SetClauseList 'CURSOR'
   {
     parser.suggestKeywords(['WHEN', 'WHERE', 'DELETE']);
   }
 | 'WHEN' 'MATCHED' 'THEN' MergeMatchedAction WhereClause_EDIT OptionalMergeDeleteWhere
 | 'WHEN' 'MATCHED' 'THEN' MergeMatchedAction OptionalWhereClause 'DELETE' 'CURSOR'
   {
     parser.suggestKeywords(['WHERE']);
   }
 | 'WHEN' 'MATCHED' 'THEN' MergeMatchedAction OptionalWhereClause 'DELETE' WhereClause_EDIT
 | 'WHEN' 'MATCHED' 'THEN' MergeMatchedAction WhereClause 'CURSOR' OptionalMergeDeleteWhere
   {
     parser.suggestKeywords(['WHEN', 'DELETE']);
   }
 | 'WHEN' 'NOT' 'CURSOR'
   {
     parser.suggestKeywords(['MATCHED']);
   }
 | 'WHEN' 'NOT' 'MATCHED' 'CURSOR'
   {
     parser.suggestKeywords(['THEN']);
   }
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' 'CURSOR'
   {
     parser.suggestKeywords(['INSERT']);
   }
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' 'INSERT' 'CURSOR'
   {
     parser.suggestKeywords(['VALUES', '(']);
   }
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' 'INSERT' ParenthesizedColumnList 'CURSOR'
   {
     parser.suggestKeywords(['VALUES']);
   }
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' 'INSERT' OptionalParenthesizedColumnList 'VALUES' 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' 'INSERT' OptionalParenthesizedColumnList 'VALUES' '(' 'CURSOR'
   {
     parser.valueExpressionSuggest();
   }
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' 'INSERT' ParenthesizedColumnList_EDIT 'VALUES' '(' InValueList ')'
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' 'INSERT' OptionalParenthesizedColumnList 'VALUES' ParenthesizedRowValuesList_EDIT
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' MergeNotMatchedAction 'CURSOR' OptionalWhereClause
   {
     parser.suggestKeywords(['WHEN', 'WHERE']);
   }
 | 'WHEN' 'NOT' 'MATCHED' 'THEN' MergeNotMatchedAction WhereClause_EDIT
 ;
