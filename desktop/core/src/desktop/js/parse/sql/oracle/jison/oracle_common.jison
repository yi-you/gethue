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

OptionalReturningClause
 :
 | ReturningClause
 ;

ReturningClause
 : 'RETURNING' ReturningExpressionList OptionalIntoClause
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

ReturningTargetList
 : ReturningTarget
 | ReturningTargetList ',' ReturningTarget
 ;

ReturningTarget
 : 'BIND_VARIABLE'
 | RegularOrBacktickedIdentifier
 ;

OptionalPivotClause
 :
 | PivotClause
 ;

OptionalPivotAlias
 :
 | 'AS' RegularOrBacktickedIdentifier
 ;

PivotAggregation
 : ValueExpression OptionalPivotAlias
 ;

PivotInValue
 : ValueExpression OptionalPivotAlias
 ;

PivotInValueList
 : PivotInValue
 | PivotInValueList ',' PivotInValue
 ;

PivotClause
 : 'PIVOT' '(' PivotAggregationList 'FOR' PivotForColumn 'IN' '(' PivotInValueList ')' ')'
 | 'UNPIVOT' '(' PivotAggregationList 'FOR' PivotForColumn 'IN' '(' PivotInValueList ')' ')'
 | 'UNPIVOT' 'INCLUDE' 'NULLS' '(' PivotAggregationList 'FOR' PivotForColumn 'IN' '(' PivotInValueList ')' ')'
 | 'UNPIVOT' 'EXCLUDE' 'NULLS' '(' PivotAggregationList 'FOR' PivotForColumn 'IN' '(' PivotInValueList ')' ')'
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
