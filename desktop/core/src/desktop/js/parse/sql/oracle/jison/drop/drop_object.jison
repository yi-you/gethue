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
 : DropObjectStatement
 ;

DataDefinition_EDIT
 : DropObjectStatement_EDIT
 ;

DropObjectStatement
 : 'DROP' 'INDEX' OptionalIfExists SchemaQualifiedIdentifier OptionalDropCascade
 | 'DROP' 'SEQUENCE' OptionalIfExists SchemaQualifiedIdentifier
 | 'DROP' OptionalPublic 'SYNONYM' OptionalIfExists SchemaQualifiedTableIdentifier
 | 'DROP' 'PROCEDURE' PlSqlQualifiedName
 | 'DROP' 'FUNCTION' PlSqlQualifiedName
 | 'DROP' 'PACKAGE' OptionalPlSqlPackageBody PlSqlQualifiedName
 | 'DROP' 'TRIGGER' PlSqlQualifiedName
 | 'DROP' 'TYPE' OptionalPlSqlPackageBody PlSqlQualifiedName
 ;

DropObjectStatement_EDIT
 : 'DROP' 'INDEX' OptionalIfExists_EDIT
 | 'DROP' 'INDEX' OptionalIfExists 'CURSOR'
   {
     if (!$3) {
       parser.suggestKeywords(['IF EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'INDEX' OptionalIfExists SchemaQualifiedIdentifier_EDIT
 | 'DROP' 'INDEX' OptionalIfExists SchemaQualifiedIdentifier OptionalDropCascade 'CURSOR'
   {
     parser.suggestKeywords(['CASCADE']);
   }
 | 'DROP' 'SEQUENCE' OptionalIfExists_EDIT
 | 'DROP' 'SEQUENCE' OptionalIfExists 'CURSOR'
   {
     if (!$3) {
       parser.suggestKeywords(['IF EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'SEQUENCE' OptionalIfExists SchemaQualifiedIdentifier_EDIT
 | 'DROP' OptionalPublic 'SYNONYM' OptionalIfExists_EDIT
 | 'DROP' OptionalPublic 'SYNONYM' OptionalIfExists 'CURSOR'
   {
     if (!$4) {
       parser.suggestKeywords(['IF EXISTS']);
     }
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' OptionalPublic 'SYNONYM' OptionalIfExists SchemaQualifiedTableIdentifier_EDIT
 | 'DROP' 'PROCEDURE' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'FUNCTION' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'TRIGGER' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'PACKAGE' 'CURSOR'
   {
     parser.suggestKeywords(['BODY']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'PACKAGE' 'BODY' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'PACKAGE' OptionalPlSqlPackageBody 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'PACKAGE' OptionalPlSqlPackageBody SchemaQualifiedIdentifier_EDIT
 | 'DROP' 'TYPE' 'CURSOR'
   {
     parser.suggestKeywords(['BODY']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'TYPE' 'BODY' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'TYPE' OptionalPlSqlPackageBody 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'DROP' 'TYPE' OptionalPlSqlPackageBody SchemaQualifiedIdentifier_EDIT
 | 'DROP' 'TRIGGER' 'CURSOR'
 | 'DROP' 'PROCEDURE' SchemaQualifiedIdentifier_EDIT
 | 'DROP' 'FUNCTION' SchemaQualifiedIdentifier_EDIT
 | 'DROP' 'TRIGGER' SchemaQualifiedIdentifier_EDIT
 ;
