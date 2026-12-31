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

DataDefinition_EDIT
 : 'CREATE' 'CURSOR'
   {
     parser.suggestKeywords(['FUNCTION', 'INDEX', 'OR REPLACE', 'PACKAGE', 'PROCEDURE', 'SEQUENCE', 'SYNONYM', 'TABLE', 'TRIGGER', 'TYPE', 'VIEW']);
   }
 | 'CREATE' 'GLOBAL' 'CURSOR'
   {
     parser.suggestKeywords(['TEMPORARY']);
   }
 | 'CREATE' 'OR' 'CURSOR'
   {
     parser.suggestKeywords(['REPLACE']);
   }
 | 'CREATE' 'OR' 'REPLACE' 'CURSOR'
   {
     parser.suggestKeywords(['FUNCTION', 'PACKAGE', 'PROCEDURE', 'SYNONYM', 'TRIGGER', 'TYPE', 'VIEW']);
   }
 | 'CREATE' 'UNIQUE' 'CURSOR'
   {
     parser.suggestKeywords(['INDEX']);
   }
 | 'CREATE' 'BITMAP' 'CURSOR'
   {
     parser.suggestKeywords(['INDEX']);
   }
 | 'CREATE' 'PUBLIC' 'CURSOR'
   {
     parser.suggestKeywords(['SYNONYM']);
   }
 ;

OptionalComment
 :
 | Comment
 ;

Comment
 : 'COMMENT' QuotedValue
 ;
