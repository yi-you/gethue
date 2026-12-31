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

DataDefinition
 : IndexDefinition
 ;

DataDefinition_EDIT
 : IndexDefinition_EDIT
 ;

IndexDefinition
 : 'CREATE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier '(' IndexColumnList ')' OptionalIndexProperties
   {
     parser.addTablePrimary($6);
   }
 | 'CREATE' 'UNIQUE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier '(' IndexColumnList ')' OptionalIndexProperties
   {
     parser.addTablePrimary($7);
   }
 | 'CREATE' 'BITMAP' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier '(' IndexColumnList ')' OptionalIndexProperties
   {
     parser.addTablePrimary($7);
   }
 ;

IndexColumnList
 : IndexColumn
 | IndexColumnList ',' IndexColumn
 ;

IndexColumn
 : ValueExpression OptionalAscOrDesc
 ;

OptionalIndexProperties
 :
 | IndexProperties
 ;

IndexProperties
 : IndexProperty
 | IndexProperties IndexProperty
 ;

IndexProperty
 : 'TABLESPACE' RegularOrBacktickedIdentifier
 | 'STORAGE' '(' StorageOptionList ')'
 | RegularIdentifier
 ;

IndexDefinition_EDIT
 : 'CREATE' 'INDEX' OptionalIfNotExists 'CURSOR'
   {
     if (!$3) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'UNIQUE' 'INDEX' OptionalIfNotExists 'CURSOR'
   {
     if (!$4) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'BITMAP' 'INDEX' OptionalIfNotExists 'CURSOR'
   {
     if (!$4) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['ON']);
   }
 | 'CREATE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'INDEX' OptionalIfNotExists_EDIT
 | 'CREATE' 'UNIQUE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier_EDIT
 | 'CREATE' 'BITMAP' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier_EDIT
 | 'CREATE' 'UNIQUE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['ON']);
   }
 | 'CREATE' 'BITMAP' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['ON']);
   }
 | 'CREATE' 'UNIQUE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'BITMAP' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'UNIQUE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier_EDIT
 | 'CREATE' 'BITMAP' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier_EDIT
 | 'CREATE' 'UNIQUE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'CREATE' 'BITMAP' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'CREATE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns({ tables: [{ identifierChain: $6.identifierChain }] });
     parser.yy.result.suggestColumns.linked = true;
   }
 | 'CREATE' 'UNIQUE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns({ tables: [{ identifierChain: $7.identifierChain }] });
     parser.yy.result.suggestColumns.linked = true;
   }
 | 'CREATE' 'BITMAP' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns({ tables: [{ identifierChain: $7.identifierChain }] });
     parser.yy.result.suggestColumns.linked = true;
   }
 | 'CREATE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier '(' IndexColumnList_EDIT RightParenthesisOrError
   {
     if (($8 && $8.anyCursor) || (parser.yy.result.suggestColumns && !parser.yy.result.suggestColumns.tables)) {
       parser.suggestColumns({ tables: [{ identifierChain: $6.identifierChain }] });
     }
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.linked = true;
     }
   }
 | 'CREATE' 'UNIQUE' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier '(' IndexColumnList_EDIT RightParenthesisOrError
   {
     if (($9 && $9.anyCursor) || (parser.yy.result.suggestColumns && !parser.yy.result.suggestColumns.tables)) {
       parser.suggestColumns({ tables: [{ identifierChain: $7.identifierChain }] });
     }
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.linked = true;
     }
   }
 | 'CREATE' 'BITMAP' 'INDEX' OptionalIfNotExists SchemaQualifiedIdentifier 'ON' SchemaQualifiedTableIdentifier '(' IndexColumnList_EDIT RightParenthesisOrError
   {
     if (($9 && $9.anyCursor) || (parser.yy.result.suggestColumns && !parser.yy.result.suggestColumns.tables)) {
       parser.suggestColumns({ tables: [{ identifierChain: $7.identifierChain }] });
     }
     if (parser.yy.result.suggestColumns) {
       parser.yy.result.suggestColumns.linked = true;
     }
   }
 ;

IndexColumnList_EDIT
 : IndexColumn_EDIT
 | IndexColumn_EDIT ',' IndexColumnList
 | IndexColumnList ',' IndexColumn_EDIT
 | IndexColumnList ',' IndexColumn_EDIT ',' IndexColumnList
 | IndexColumnList ',' AnyCursor OptionalAscOrDesc    -> { anyCursor: true }
 ;

IndexColumn_EDIT
 : ValueExpression_EDIT OptionalAscOrDesc
 | ValueExpression 'CURSOR' OptionalAscOrDesc
   {
     parser.suggestKeywords(['ASC', 'DESC']);
   }
 ;
