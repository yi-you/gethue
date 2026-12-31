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

OptionalOrReplace
 :
 | 'OR' 'REPLACE'
 ;

OptionalOrReplace_EDIT
 : 'OR' 'CURSOR'
   {
     parser.suggestKeywords(['REPLACE']);
   }
 ;

OptionalPublic
 :
 | 'PUBLIC'
 ;

OptionalWith
 :
 | 'WITH'
 ;

OptionalBy
 :
 | 'BY'
 ;

OptionalGlobalTemporary
 :
 | 'GLOBAL' 'TEMPORARY'
 ;

OptionalGlobalTemporary_EDIT
 : 'GLOBAL' 'CURSOR'
   {
     parser.suggestKeywords(['TEMPORARY']);
   }
 ;

OptionalDropCascade
 :
 | 'CASCADE'
 | 'CASCADE' 'CONSTRAINTS'
 ;

OptionalDropCascade_EDIT
 : 'CASCADE' 'CURSOR'
   {
     parser.suggestKeywords(['CONSTRAINTS']);
   }
 ;

OptionalReturningClause
 :
 | ReturningClause
 ;

ReturningClause
 : 'RETURNING' ReturningClauseBody
 ;

ReturningClauseBody
 : ReturningExpressionList OptionalIntoClause
 ;

ReturningClauseBody_EDIT
 : 'CURSOR' OptionalIntoClause
   {
     parser.valueExpressionSuggest();
     parser.yy.result.suggestColumns.source = 'select';
   }
 | ReturningExpressionList_EDIT OptionalIntoClause
 ;

OptionalIntoClause
 :
 | 'INTO' ReturningTargetList
 | 'BULK' 'COLLECT' 'INTO' ReturningTargetList
 ;

ReturningExpressionList
 : ValueExpression
 | ReturningExpressionList ',' ValueExpression
 ;

ReturningExpressionList_EDIT
 : ValueExpression_EDIT
 | ReturningExpressionList ',' ValueExpression_EDIT
 | ReturningExpressionList ',' AnyCursor
   {
     parser.valueExpressionSuggest();
   }
 ;

ReturningTargetList
 : ReturningTarget
 | ReturningTargetList ',' ReturningTarget
 ;

ReturningTarget
 : 'BIND_VARIABLE'
 | RegularOrBacktickedIdentifier
 ;

// Clauses that can follow a table reference and its alias. A single optional
// nonterminal avoids additional reduce/reduce conflicts between nullable clauses.
OptionalTableClause
 :
 | PivotClause
 | SampleClause
 | VersionsClause
 ;

// Extends the generic join condition with USING (column list)
OptionalJoinCondition
 : 'USING' '(' UsingColList ')'
 ;

SampleClause
 : 'SAMPLE' '(' UnsignedNumericLiteral ')'
 | 'SAMPLE' 'BLOCK' '(' UnsignedNumericLiteral ')' 'SEED' '(' UnsignedNumericLiteral ')'
 ;

VersionsClause
 : 'VERSIONS' 'BETWEEN' FlashbackKind FlashbackValue 'BETWEEN_AND' FlashbackValue
 ;

FlashbackKind
 : 'TIMESTAMP'
 | 'SCN'
 ;

FlashbackValue
 : ValueExpression
 | 'MINVALUE'
 | 'MAXVALUE'
 ;

OptionalPivotAlias
 :
 | 'AS' RegularOrBacktickedIdentifier
 ;

PivotAggregation
 : ValueExpression OptionalPivotAlias
 | '(' ColumnReferenceList ')'
 ;

PivotInValue
 : ValueExpression OptionalPivotAlias
 | ParenthesizedValueExpressionList
 ;

PivotInValueList
 : PivotInValue
 | PivotInValueList ',' PivotInValue
 ;

PivotClause
 : 'PIVOT' '(' PivotAggregationList 'FOR' PivotForColumn 'IN' '(' PivotInValueList ')' ')'
 | 'UNPIVOT' OptionalUnpivotNulls '(' PivotAggregationList 'FOR' PivotForColumn 'IN' '(' PivotInValueList ')' ')'
 ;

PivotAggregationList
 : PivotAggregation
 | PivotAggregationList ',' PivotAggregation
 ;

PivotForColumn
 : ColumnReference
 | '(' ColumnReferenceList ')'
 ;

ColumnReferenceList
 : ColumnReference
 | ColumnReferenceList ',' ColumnReference
 ;

OptionalUnpivotNulls
 :
 | 'INCLUDE' 'NULLS'
 | 'EXCLUDE' 'NULLS'
 ;

PivotAggregationList_EDIT
 : AnyCursor OptionalPivotAlias
   {
     parser.suggestColumns();
   }
 | PivotAggregationList ',' AnyCursor
   {
     parser.suggestColumns();
   }
 ;

PivotForColumn_EDIT
 : AnyCursor
   {
     parser.suggestColumns();
   }
 | ColumnReference_EDIT
 ;

PivotClause_EDIT
 : 'PIVOT' '(' PivotAggregationList_EDIT OptionalPivotAlias 'FOR' PivotForColumn 'IN' '(' PivotInValueList ')' ')'
 | 'PIVOT' '(' PivotAggregationList 'CURSOR' RightParenthesisOrError
   {
     parser.suggestKeywords(['FOR']);
   }
 | 'PIVOT' '(' PivotAggregationList 'FOR' PivotForColumn_EDIT 'IN' '(' PivotInValueList ')' ')'
 | 'UNPIVOT' OptionalUnpivotNulls '(' PivotAggregationList_EDIT OptionalPivotAlias 'FOR' PivotForColumn 'IN' '(' PivotInValueList ')' ')'
 | 'UNPIVOT' OptionalUnpivotNulls '(' PivotAggregationList 'CURSOR' RightParenthesisOrError
   {
     parser.suggestKeywords(['FOR']);
   }
 | 'UNPIVOT' OptionalUnpivotNulls '(' PivotAggregationList 'FOR' PivotForColumn_EDIT 'IN' '(' PivotInValueList ')' ')'
 ;

OptionalPivotClause_EDIT
 :
 | PivotClause_EDIT
 ;

// Additional tokens which can appear at the start of an invalid statement.
NonStartingToken
 : 'ADD'
 | 'ANY'
 | 'EXCLUDE'
 | 'INCLUDE'
 | 'LINK'
 | 'NULLS'
 | 'AUTHID'
 | 'AUTONOMOUS_TRANSACTION'
 | 'BEGIN'
 | 'BODY'
 | 'BULK'
 | 'CLOSE'
 | 'COLLECT'
 | 'CONSTANT'
 | 'CONTINUE'
 | 'CURSOR_ATTRIBUTE'
 | 'DETERMINISTIC'
 | 'EDITIONABLE'
 | 'ELSIF'
 | 'EXCEPTION'
 | 'EXECUTE'
 | 'EXIT'
 | 'FORALL'
 | 'GOTO'
 | 'IMMEDIATE'
 | 'INOUT'
 | 'LOOP'
 | 'NOCOPY'
 | 'NONEDITIONABLE'
 | 'OPEN'
 | 'OTHERS'
 | 'OUT'
 | 'PARALLEL_ENABLE'
 | 'PIPE'
 | 'PIPELINED'
 | 'PLSQL_CURSOR'
 | 'RAISE'
 | 'RECORD'
 | 'RESULT_CACHE'
 | 'RETURN'
 | 'REVERSE'
 | 'SUBTYPE'
 | 'WHILE'
 | 'BINARY_DOUBLE'
 | 'BINARY_FLOAT'
 | 'BFILE'
 | 'BITMAP'
 | 'BLOB'
 | 'BYTE'
 | 'CACHE'
 | 'CHECK'
 | 'CLOB'
 | 'COLUMN'
 | 'CONNECT'
 | 'CONNECT_BY_ROOT'
 | 'CONSTRAINT'
 | 'CONSTRAINTS'
 | 'CURRENT_DATE'
 | 'CURRENT_TIMESTAMP'
 | 'CYCLE'
 | 'DATE'
 | 'DEFAULT'
 | 'DENSE_RANK'
 | 'DISABLE'
 | 'DUAL'
 | 'ENABLE'
 | 'FETCH'
 | 'FIRST'
 | 'FOR'
 | 'FORCE'
 | 'FOREIGN'
 | 'FUNCTION'
 | 'GENERATED'
 | 'GLOBAL'
 | 'HASH'
 | 'IDENTITY'
 | 'INCREMENT'
 | 'INDEX'
 | 'INTERSECT'
 | 'INTERVAL'
 | 'KEEP'
 | 'KEY'
 | 'LAST'
 | 'LESS'
 | 'LEVEL'
 | 'LIST'
 | 'LOCAL'
 | 'LOCKED'
 | 'LONG'
 | 'MATCHED'
 | 'MAXVALUE'
 | 'MINUS'
 | 'MINVALUE'
 | 'MODIFY'
 | 'MOVEMENT'
 | 'NCHAR'
 | 'NCLOB'
 | 'NEXT'
 | 'NOFORCE'
 | 'NOCACHE'
 | 'NOCYCLE'
 | 'NOMAXVALUE'
 | 'NOMINVALUE'
 | 'NOORDER'
 | 'NOPARTITION'
 | 'NOWAIT'
 | 'NUMBER'
 | 'NUMERIC'
 | 'NVARCHAR2'
 | 'OFFSET'
 | 'ONLY'
 | 'OUTER_JOIN'
 | 'PACKAGE'
 | 'PARTITIONS'
 | 'PERCENT'
 | 'PIVOT'
 | 'PLAN'
 | 'PLS_INTEGER'
 | 'PRAGMA'
 | 'PRIMARY'
 | 'PRIOR'
 | 'PROCEDURE'
 | 'PUBLIC'
 | 'RAW'
 | 'READ'
 | 'REFERENCES'
 | 'RENAME'
 | 'REPLACE'
 | 'RETURNING'
 | 'REUSE'
 | 'ROWID'
 | 'ROWNUM'
 | 'SEQUENCE'
 | 'SESSION'
 | 'SIBLINGS'
 | 'SKIP'
 | 'START'
 | 'STORAGE'
 | 'SYNONYM'
 | 'SYS_REFCURSOR'
 | 'SYSDATE'
 | 'SYSTIMESTAMP'
 | 'TABLESPACE'
 | 'TEMPORARY'
 | 'THAN'
 | 'TIES'
 | 'TIME'
 | 'TRIGGER'
 | 'TRIGGERS'
 | 'TYPE'
 | 'UNIQUE'
 | 'UNPIVOT'
 | 'UNUSED'
 | 'UROWID'
 | 'USING'
 | 'VARCHAR2'
 | 'WAIT'
 | 'WITHIN'
 | 'XMLTYPE'
 | 'ZONE'
 ;
