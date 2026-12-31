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
 : AlterObjectStatement
 ;

DataDefinition_EDIT
 : 'ALTER' 'CURSOR'
   {
     parser.suggestKeywords([
       'FUNCTION',
       'INDEX',
       'PACKAGE',
       'PROCEDURE',
       'SEQUENCE',
       'SESSION',
       'TABLE',
       'TRIGGER',
       'TYPE',
       'VIEW'
     ]);
   }
 | 'ALTER' 'PACKAGE' 'CURSOR'
   {
     parser.suggestKeywords(['BODY']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'ALTER' 'PACKAGE' OptionalPlSqlPackageBody 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'ALTER' 'TYPE' 'CURSOR'
   {
     parser.suggestKeywords(['BODY']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'ALTER' 'TYPE' OptionalPlSqlPackageBody 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'ALTER' 'VIEW' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'ALTER' 'INDEX' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'ALTER' 'PROCEDURE' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'ALTER' 'FUNCTION' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'ALTER' 'TRIGGER' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'ALTER' 'VIEW' SchemaQualifiedIdentifier_EDIT
 | 'ALTER' 'INDEX' SchemaQualifiedIdentifier_EDIT
 | 'ALTER' 'SEQUENCE' SchemaQualifiedIdentifier_EDIT
 | 'ALTER' 'PROCEDURE' SchemaQualifiedIdentifier_EDIT
 | 'ALTER' 'FUNCTION' SchemaQualifiedIdentifier_EDIT
 | 'ALTER' 'PACKAGE' OptionalPlSqlPackageBody SchemaQualifiedIdentifier_EDIT
 | 'ALTER' 'TRIGGER' SchemaQualifiedIdentifier_EDIT
 | 'ALTER' 'TYPE' OptionalPlSqlPackageBody SchemaQualifiedIdentifier_EDIT
 | 'ALTER' 'VIEW' SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['COMPILE', 'COMPILE DEBUG']);
   }
 | 'ALTER' 'PROCEDURE' SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['COMPILE', 'COMPILE DEBUG']);
   }
 | 'ALTER' 'FUNCTION' SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['COMPILE', 'COMPILE DEBUG']);
   }
 | 'ALTER' 'PACKAGE' OptionalPlSqlPackageBody SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['COMPILE', 'COMPILE DEBUG']);
   }
 | 'ALTER' 'TYPE' OptionalPlSqlPackageBody SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['COMPILE', 'COMPILE DEBUG']);
   }
 | 'ALTER' 'INDEX' SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['DISABLE', 'ENABLE', 'MONITORING USAGE', 'REBUILD', 'RENAME', 'UNUSABLE']);
   }
 | 'ALTER' 'TRIGGER' SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['COMPILE', 'DISABLE', 'ENABLE', 'RENAME']);
   }
 | 'ALTER' 'SEQUENCE' SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['CACHE', 'CYCLE', 'INCREMENT', 'MAXVALUE', 'MINVALUE', 'NOCACHE', 'NOCYCLE', 'NOMAXVALUE', 'NOMINVALUE', 'NOORDER', 'ORDER']);
   }
 ;

AlterObjectStatement
 : 'ALTER' 'VIEW' SchemaQualifiedIdentifier OptionalCompile
 | 'ALTER' 'INDEX' SchemaQualifiedIdentifier AlterIndexOptions
 | 'ALTER' 'SEQUENCE' SchemaQualifiedIdentifier AlterSequenceOptions
 | 'ALTER' 'PROCEDURE' SchemaQualifiedIdentifier OptionalCompile
 | 'ALTER' 'FUNCTION' SchemaQualifiedIdentifier OptionalCompile
 | 'ALTER' 'PACKAGE' OptionalPlSqlPackageBody SchemaQualifiedIdentifier OptionalCompile
 | 'ALTER' 'TYPE' OptionalPlSqlPackageBody SchemaQualifiedIdentifier OptionalCompile
 | 'ALTER' 'TRIGGER' SchemaQualifiedIdentifier AlterTriggerOptions
 ;

OptionalCompile
 :
 | 'COMPILE'
 | 'COMPILE' 'DEBUG'
 ;

AlterIndexOptions
 :
 | 'REBUILD'
 | 'REBUILD' 'ONLINE'
 | 'UNUSABLE'
 | 'MONITORING' 'USAGE'
 | 'NOMONITORING' 'USAGE'
 | 'ENABLE'
 | 'DISABLE'
 | 'RENAME' 'TO' SchemaQualifiedIdentifier
 ;

AlterSequenceOptions
 :
 | 'INCREMENT' 'BY' SignedInteger
 | 'MINVALUE' SignedInteger
 | 'NOMINVALUE'
 | 'MAXVALUE' SignedInteger
 | 'NOMAXVALUE'
 | 'CYCLE'
 | 'NOCYCLE'
 | 'CACHE' SignedInteger
 | 'NOCACHE'
 | 'ORDER'
 | 'NOORDER'
 | 'START' 'WITH' SignedInteger
 ;

AlterTriggerOptions
 :
 | 'ENABLE'
 | 'DISABLE'
 | 'COMPILE'
 | 'RENAME' 'TO' SchemaQualifiedIdentifier
 ;
