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
 : SynonymDefinition
 ;

DataDefinition_EDIT
 : SynonymDefinition_EDIT
 ;

SynonymDefinition
 : 'CREATE' 'SYNONYM' OptionalIfNotExists SchemaQualifiedIdentifier 'FOR' SchemaQualifiedTableIdentifier
 | 'CREATE' 'OR' 'REPLACE' 'SYNONYM' OptionalIfNotExists SchemaQualifiedIdentifier 'FOR' SchemaQualifiedTableIdentifier
 | 'CREATE' 'PUBLIC' 'SYNONYM' OptionalIfNotExists SchemaQualifiedIdentifier 'FOR' SchemaQualifiedTableIdentifier
 | 'CREATE' 'OR' 'REPLACE' 'PUBLIC' 'SYNONYM' OptionalIfNotExists SchemaQualifiedIdentifier 'FOR' SchemaQualifiedTableIdentifier
 ;

SynonymDefinition_EDIT
 : 'CREATE' 'SYNONYM' OptionalIfNotExists 'CURSOR'
   {
     if (!$3) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'OR' 'REPLACE' 'SYNONYM' OptionalIfNotExists 'CURSOR'
   {
     if (!$5) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'PUBLIC' 'SYNONYM' OptionalIfNotExists 'CURSOR'
   {
     if (!$4) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'OR' 'REPLACE' 'PUBLIC' 'SYNONYM' OptionalIfNotExists 'CURSOR'
   {
     if (!$6) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'SYNONYM' OptionalIfNotExists_EDIT
 | 'CREATE' 'SYNONYM' OptionalIfNotExists SchemaQualifiedIdentifier_EDIT
 | 'CREATE' 'SYNONYM' OptionalIfNotExists SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['FOR']);
   }
 | 'CREATE' 'SYNONYM' OptionalIfNotExists SchemaQualifiedIdentifier 'FOR' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'SYNONYM' OptionalIfNotExists SchemaQualifiedIdentifier 'FOR' SchemaQualifiedTableIdentifier_EDIT
 ;
