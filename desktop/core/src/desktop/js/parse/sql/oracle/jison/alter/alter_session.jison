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
 : AlterSessionStatement
 ;

DataDefinition_EDIT
 : AlterSessionStatement_EDIT
 ;

AlterSessionStatement
 : 'ALTER' 'SESSION' 'SET' AlterSessionOptionList
 | 'ALTER' 'SESSION' 'CLOSE' 'DATABASE' 'LINK' RegularOrBacktickedIdentifier
 ;

AlterSessionOptionList
 : AlterSessionOption
 | AlterSessionOptionList AlterSessionOption
 ;

AlterSessionOption
 : RegularOrBacktickedIdentifier '=' AlterSessionValue
 | RegularOrBacktickedIdentifier AlterSessionValue
 ;

AlterSessionValue
 : RegularOrBacktickedIdentifier
 | QuotedValue
 | SignedInteger
 | 'TRUE'
 | 'FALSE'
 | 'NULL'
 ;

AlterSessionStatement_EDIT
 : 'ALTER' 'SESSION' 'CURSOR'
   {
     parser.suggestKeywords(['SET']);
   }
 | 'ALTER' 'SESSION' 'SET' 'CURSOR'
   {
     parser.suggestKeywords(['CURRENT_SCHEMA', 'NLS_DATE_FORMAT', 'NLS_NUMERIC_CHARACTERS', 'ISOLATION_LEVEL']);
   }
 | 'ALTER' 'SESSION' 'SET' RegularOrBacktickedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['=']);
   }
 | 'ALTER' 'SESSION' 'SET' RegularOrBacktickedIdentifier '=' 'CURSOR'
   {
     parser.suggestKeywords(['TRUE', 'FALSE']);
   }
 ;
