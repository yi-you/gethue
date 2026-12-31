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
 : CommentOn
 ;

DataDefinition_EDIT
 : CommentOn_EDIT
 ;

CommentOn
 : 'COMMENT' 'ON' CommentObject 'IS' QuotedValue
 ;

CommentObject
 : 'TABLE' SchemaQualifiedTableIdentifier
 | 'COLUMN' ColumnReference
   {
     if ($2 && $2.length > 1) {
       parser.addTablePrimary({ identifierChain: $2.slice(0, -1) });
     }
   }
 | 'VIEW' SchemaQualifiedTableIdentifier
 | 'INDEX' SchemaQualifiedTableIdentifier
 | 'SEQUENCE' SchemaQualifiedTableIdentifier
 | 'SYNONYM' SchemaQualifiedTableIdentifier
 ;

CommentOn_EDIT
 : 'COMMENT' 'CURSOR'
   {
     parser.suggestKeywords(['ON']);
   }
 | 'COMMENT' 'ON' 'CURSOR'
   {
     parser.suggestKeywords(['TABLE', 'COLUMN', 'VIEW', 'INDEX', 'SEQUENCE', 'SYNONYM']);
   }
 | 'COMMENT' 'ON' 'TABLE' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'COMMENT' 'ON' 'TABLE' SchemaQualifiedTableIdentifier_EDIT
 | 'COMMENT' 'ON' 'TABLE' SchemaQualifiedTableIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['IS']);
   }
 | 'COMMENT' 'ON' 'COLUMN' 'CURSOR'
   {
     parser.suggestColumns();
   }
 | 'COMMENT' 'ON' 'COLUMN' ColumnReference_EDIT
   {
     // The table is not a FROM clause primary, so skip linking the columns to it.
     const suggestColumns = parser.yy.result.suggestColumns;
     if (suggestColumns && suggestColumns.identifierChain) {
       suggestColumns.tables = [{ identifierChain: suggestColumns.identifierChain }];
       delete suggestColumns.identifierChain;
       suggestColumns.linked = true;
     }
   }
 | 'COMMENT' 'ON' 'COLUMN' ColumnReference 'CURSOR'
   {
     parser.suggestKeywords(['IS']);
   }
 | 'COMMENT' 'ON' 'VIEW' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'COMMENT' 'ON' 'VIEW' SchemaQualifiedTableIdentifier_EDIT
 | 'COMMENT' 'ON' 'VIEW' SchemaQualifiedTableIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['IS']);
   }
 | 'COMMENT' 'ON' 'INDEX' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'COMMENT' 'ON' 'INDEX' SchemaQualifiedTableIdentifier_EDIT
 | 'COMMENT' 'ON' 'INDEX' SchemaQualifiedTableIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['IS']);
   }
 | 'COMMENT' 'ON' 'SEQUENCE' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'COMMENT' 'ON' 'SEQUENCE' SchemaQualifiedTableIdentifier_EDIT
 | 'COMMENT' 'ON' 'SEQUENCE' SchemaQualifiedTableIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['IS']);
   }
 | 'COMMENT' 'ON' 'SYNONYM' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'COMMENT' 'ON' 'SYNONYM' SchemaQualifiedTableIdentifier_EDIT
 | 'COMMENT' 'ON' 'SYNONYM' SchemaQualifiedTableIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['IS']);
   }
 | 'COMMENT' 'ON' CommentObject 'IS' 'CURSOR'
   {
     parser.suggestKeywords(['NULL']);
   }
 ;
