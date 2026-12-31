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
 : GrantStatement
 | RevokeStatement
 ;

DataDefinition_EDIT
 : GrantStatement_EDIT
 | RevokeStatement_EDIT
 ;

GrantStatement
 : 'GRANT' GrantPrivilegeList OptionalGrantOn 'TO' GranteeList OptionalWithGrantOption
 ;

RevokeStatement
 : 'REVOKE' GrantPrivilegeList OptionalGrantOn 'FROM' GranteeList OptionalDropCascade
 ;

OptionalGrantOn
 :
 | 'ON' GrantObject
 ;

GrantObject
 : SchemaQualifiedTableIdentifier
 | 'TABLE' SchemaQualifiedTableIdentifier
 | 'VIEW' SchemaQualifiedTableIdentifier
 | 'SEQUENCE' SchemaQualifiedTableIdentifier
 | 'INDEX' SchemaQualifiedTableIdentifier
 | 'SYNONYM' SchemaQualifiedTableIdentifier
 | 'PROCEDURE' SchemaQualifiedTableIdentifier
 | 'FUNCTION' SchemaQualifiedTableIdentifier
 | 'PACKAGE' SchemaQualifiedTableIdentifier
 | 'TYPE' SchemaQualifiedTableIdentifier
 ;

GrantPrivilegeList
 : GrantPrivilege
 | GrantPrivilegeList ',' GrantPrivilege
 ;

GrantPrivilege
 : GrantPrivilegeName OptionalPrivilegeColumns
 ;

GrantPrivilegeName
 : RegularOrBacktickedIdentifier
 | 'SELECT'
 | 'INSERT'
 | 'UPDATE'
 | 'DELETE'
 | 'ALL'
 | 'CREATE'
 | 'ALTER'
 | 'DROP'
 | 'INDEX'
 | 'REFERENCES'
 | 'MERGE'
 | 'TRUNCATE'
 | 'ANY'
 ;

OptionalPrivilegeColumns
 :
 | ParenthesizedColumnList
 ;

GranteeList
 : RegularOrBacktickedIdentifier
 | 'PUBLIC'
 | GranteeList ',' RegularOrBacktickedIdentifier
 | GranteeList ',' 'PUBLIC'
 ;

OptionalWithGrantOption
 :
 | 'WITH' 'GRANT' 'OPTION'
 ;

GrantStatement_EDIT
 : 'GRANT' 'CURSOR'
   {
     parser.suggestKeywords(['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'ALL', 'CREATE', 'ALTER', 'DROP', 'INDEX', 'REFERENCES']);
   }
 | 'GRANT' GrantPrivilegeList 'CURSOR'
   {
     parser.suggestKeywords(['ON', 'TO']);
   }
 | 'GRANT' GrantPrivilegeList 'ON' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'GRANT' GrantPrivilegeList OptionalGrantOn 'TO' 'CURSOR'
   {
     parser.suggestKeywords(['PUBLIC']);
   }
 | 'GRANT' GrantPrivilegeList OptionalGrantOn 'TO' GranteeList 'CURSOR'
   {
     parser.suggestKeywords(['WITH GRANT OPTION']);
   }
 ;

RevokeStatement_EDIT
 : 'REVOKE' 'CURSOR'
   {
     parser.suggestKeywords(['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'ALL', 'CREATE', 'ALTER', 'DROP', 'INDEX', 'REFERENCES']);
   }
 | 'REVOKE' GrantPrivilegeList 'CURSOR'
   {
     parser.suggestKeywords(['ON', 'FROM']);
   }
 | 'REVOKE' GrantPrivilegeList 'ON' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'REVOKE' GrantPrivilegeList OptionalGrantOn 'FROM' 'CURSOR'
   {
     parser.suggestKeywords(['PUBLIC']);
   }
 | 'REVOKE' GrantPrivilegeList OptionalGrantOn 'FROM' GranteeList 'CURSOR'
   {
     parser.suggestKeywords(['CASCADE CONSTRAINTS']);
   }
 ;
