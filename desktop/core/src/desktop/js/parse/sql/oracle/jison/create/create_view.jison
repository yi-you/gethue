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
 : ViewDefinition
 ;

DataDefinition_EDIT
 : ViewDefinition_EDIT
 ;

ViewDefinition
 : 'CREATE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' QuerySpecification OptionalWithReadOnly
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' QuerySpecification OptionalWithReadOnly
 | 'CREATE' 'OR' 'REPLACE' OptionalViewAttributes 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' QuerySpecification OptionalWithReadOnly
 | 'CREATE' OptionalViewAttributes 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' QuerySpecification OptionalWithReadOnly
 ;

// [EDITIONABLE | NONEDITIONABLE] [FORCE | NOFORCE]
OptionalViewAttributes
 : 'FORCE'
 | 'NOFORCE'
 | 'EDITIONABLE' OptionalForceOrNoForce
 | 'NONEDITIONABLE' OptionalForceOrNoForce
 ;

OptionalForceOrNoForce
 :
 | 'FORCE'
 | 'NOFORCE'
 ;

OptionalWithReadOnly
 :
 | 'WITH' 'READ' 'ONLY'
 ;

ViewDefinition_EDIT
 : 'CREATE' 'VIEW' OptionalIfNotExists 'CURSOR'
   {
     if (!$3) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists 'CURSOR'
   {
     if (!$5) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'VIEW' OptionalIfNotExists_EDIT
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists_EDIT
 | 'CREATE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier_EDIT OptionalParenthesizedViewColumnList 'AS' QuerySpecification
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier_EDIT OptionalParenthesizedViewColumnList 'AS' QuerySpecification
 | 'CREATE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier ParenthesizedViewColumnList_EDIT OptionalWithReadOnly
 | 'CREATE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier ParenthesizedViewColumnList_EDIT 'AS' QuerySpecification OptionalWithReadOnly
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier ParenthesizedViewColumnList_EDIT 'AS' QuerySpecification OptionalWithReadOnly
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier ParenthesizedViewColumnList_EDIT OptionalWithReadOnly
 | 'CREATE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'CURSOR'
   {
     parser.suggestKeywords([{ value: 'AS', weight: 1 }]);
   }
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'CURSOR'
   {
     parser.suggestKeywords([{ value: 'AS', weight: 1 }]);
   }
 | 'CREATE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' 'CURSOR'
   {
     parser.suggestKeywords(['SELECT']);
   }
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' 'CURSOR'
   {
     parser.suggestKeywords(['SELECT']);
   }
 | 'CREATE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' QuerySpecification_EDIT OptionalWithReadOnly
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' QuerySpecification_EDIT OptionalWithReadOnly
 | 'CREATE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' QuerySpecification 'CURSOR'
   {
     parser.suggestKeywords(['WITH READ ONLY']);
   }
 | 'CREATE' 'OR' 'REPLACE' 'VIEW' OptionalIfNotExists SchemaQualifiedIdentifier OptionalParenthesizedViewColumnList 'AS' QuerySpecification 'CURSOR'
   {
     parser.suggestKeywords(['WITH READ ONLY']);
   }
 ;

OptionalParenthesizedViewColumnList
 :
 | ParenthesizedViewColumnList
 ;

ParenthesizedViewColumnList
 : '(' ViewColumnList ')'
 ;

ParenthesizedViewColumnList_EDIT
 : '(' ViewColumnList_EDIT RightParenthesisOrError
 | '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns();
   }
 | '(' ViewColumnList ',' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns();
   }
 ;

ViewColumnList
 : ColumnReference
 | ViewColumnList ',' ColumnReference
 ;

ViewColumnList_EDIT
 : ColumnReference 'CURSOR'                                      -> $1
 | ColumnReference 'CURSOR' ',' ViewColumnList                   -> $1
 | ViewColumnList ',' ColumnReference 'CURSOR'                   -> $3
 | ViewColumnList ',' ColumnReference 'CURSOR' ',' ViewColumnList -> $3
 ;
