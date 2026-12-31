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
 : AlterTable
 ;

DataDefinition_EDIT
 : AlterTable_EDIT
 ;

AlterTable
 : AlterTableLeftSide AlterTableActionList
 ;

AlterTable_EDIT
 : AlterTableLeftSide_EDIT
 | AlterTableLeftSide_EDIT AlterTableActionList
 | AlterTableLeftSide 'CURSOR'
   {
     parser.suggestKeywords(['ADD', 'MODIFY', 'DROP', 'RENAME', 'ENABLE', 'DISABLE', 'SET', 'MOVE']);
   }
 | AlterTableLeftSide AlterTableActionList_EDIT
 | AlterTableLeftSide AlterTableActionList 'CURSOR'
 ;

AlterTableLeftSide
 : 'ALTER' 'TABLE' SchemaQualifiedTableIdentifier
   {
     parser.addTablePrimary($3);
   }
 ;

AlterTableLeftSide_EDIT
 : 'ALTER' 'TABLE' SchemaQualifiedTableIdentifier_EDIT
   {
     if (parser.yy.result.suggestTables) {
       parser.yy.result.suggestTables.onlyTables = true;
     }
   }
 | 'ALTER' 'TABLE' 'CURSOR'
   {
     parser.suggestTables({ onlyTables: true });
     parser.suggestDatabases({ appendDot: true });
   }
 ;

AlterTableActionList
 : AlterTableAction
 | AlterTableActionList ',' AlterTableAction
 | AlterTableActionList AlterTableAction
 ;

AlterTableActionList_EDIT
 : AlterTableAction_EDIT
 | AlterTableAction_EDIT ',' AlterTableActionList
 | AlterTableActionList ',' AlterTableAction_EDIT
 ;

AlterTableAction
 : 'ADD' ParenthesizedColumnSpecificationList
 | 'ADD' ColumnSpecification
 | 'ADD' TableConstraint
 | 'MODIFY' ParenthesizedColumnSpecificationList
 | 'MODIFY' ColumnSpecification
 | 'MODIFY' ColumnIdentifier OptionalColumnOptions
 | 'MOVE' 'TABLESPACE' RegularOrBacktickedIdentifier
 | 'DROP' 'COLUMN' ColumnIdentifier OptionalDropCascade
 | 'DROP' '(' ColumnList ')' OptionalDropCascade
 | 'DROP' 'CONSTRAINT' RegularOrBacktickedIdentifier OptionalDropCascade
 | 'DROP' 'PRIMARY' 'KEY' OptionalDropCascade
 | 'DROP' 'UNIQUE' ParenthesizedColumnList OptionalDropCascade
 | 'DROP' 'FOREIGN' 'KEY' RegularOrBacktickedIdentifier OptionalDropCascade
 | 'RENAME' 'COLUMN' ColumnIdentifier 'TO' ColumnIdentifier
 | 'RENAME' 'CONSTRAINT' RegularOrBacktickedIdentifier 'TO' RegularOrBacktickedIdentifier
 | 'RENAME' 'TO' SchemaQualifiedTableIdentifier
 | 'ENABLE' 'CONSTRAINT' RegularOrBacktickedIdentifier
 | 'ENABLE' 'PRIMARY' 'KEY'
 | 'DISABLE' 'CONSTRAINT' RegularOrBacktickedIdentifier OptionalDropCascade
 | 'ENABLE' 'ALL' 'TRIGGERS'
 | 'DISABLE' 'ALL' 'TRIGGERS'
 | 'SET' 'UNUSED' 'COLUMN' ColumnIdentifier
 ;

AlterTableAction_EDIT
 : 'ADD' 'CURSOR'
   {
     parser.suggestKeywords(['CONSTRAINT', 'PRIMARY KEY', 'UNIQUE', 'FOREIGN KEY', 'CHECK']);
   }
 | 'ADD' '(' 'CURSOR'
   {
     parser.suggestColumns();
     parser.suggestKeywords(parser.getColumnDataTypeKeywords());
   }
 | 'ADD' ParenthesizedColumnSpecificationList_EDIT
 | 'ADD' ColumnSpecification_EDIT
 | 'ADD' TableConstraint_EDIT
 | 'MODIFY' 'CURSOR'
   {
     parser.suggestColumns();
   }
 | 'MODIFY' '(' 'CURSOR'
   {
     parser.suggestColumns();
   }
 | 'MODIFY' ParenthesizedColumnSpecificationList_EDIT
 | 'MODIFY' ColumnSpecification_EDIT
 | 'DROP' 'CURSOR'
   {
     parser.suggestKeywords(['COLUMN', 'CONSTRAINT', 'PRIMARY KEY', 'UNIQUE', 'FOREIGN KEY']);
   }
 | 'DROP' 'COLUMN' 'CURSOR'
   {
     parser.suggestColumns();
   }
 | 'DROP' 'COLUMN' ColumnIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['CASCADE', 'CASCADE CONSTRAINTS']);
   }
 | 'DROP' '(' ColumnList ')' 'CURSOR'
   {
     parser.suggestKeywords(['CASCADE', 'CASCADE CONSTRAINTS']);
   }
 | 'DROP' 'CONSTRAINT' 'CURSOR'
   {
     parser.suggestKeywords(['CASCADE']);
   }
 | 'DROP' 'PRIMARY' 'KEY' 'CURSOR'
   {
     parser.suggestKeywords(['CASCADE']);
   }
 | 'RENAME' 'CURSOR'
   {
     parser.suggestKeywords(['COLUMN', 'CONSTRAINT', 'TO']);
   }
 | 'RENAME' 'COLUMN' 'CURSOR'
   {
     parser.suggestColumns();
   }
 | 'RENAME' 'COLUMN' ColumnIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['TO']);
   }
 | 'RENAME' 'TO' 'CURSOR'
   {
     parser.suggestKeywords(['new_table_name']);
   }
 | 'ENABLE' 'CURSOR'
   {
     parser.suggestKeywords(['CONSTRAINT', 'PRIMARY KEY', 'ALL TRIGGERS']);
   }
 | 'ENABLE' 'PRIMARY' 'CURSOR'
   {
     parser.suggestKeywords(['KEY']);
   }
 | 'MOVE' 'CURSOR'
   {
     parser.suggestKeywords(['TABLESPACE']);
   }
 | 'DISABLE' 'CURSOR'
   {
     parser.suggestKeywords(['CONSTRAINT', 'ALL TRIGGERS']);
   }
 | 'SET' 'CURSOR'
   {
     parser.suggestKeywords(['UNUSED COLUMN']);
   }
 ;
