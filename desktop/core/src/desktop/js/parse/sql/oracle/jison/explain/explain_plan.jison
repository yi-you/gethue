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
 : ExplainPlanStatement
 ;

DataDefinition_EDIT
 : ExplainPlanStatement_EDIT
 ;

ExplainPlanStatement
 : 'EXPLAIN' 'PLAN' OptionalExplainPlanOptions 'FOR' QuerySpecification
 | 'EXPLAIN' 'PLAN' OptionalExplainPlanOptions 'FOR' DataManipulation
 ;

OptionalExplainPlanOptions
 :
 | 'SET' RegularIdentifier '=' QuotedValue OptionalExplainInto
 | 'INTO' SchemaQualifiedIdentifier
 ;

OptionalExplainInto
 :
 | 'INTO' SchemaQualifiedIdentifier
 ;

ExplainPlanStatement_EDIT
 : 'EXPLAIN' 'CURSOR'
   {
     parser.suggestKeywords(['PLAN']);
   }
 | 'EXPLAIN' 'PLAN' 'CURSOR'
   {
     parser.suggestKeywords(['FOR', 'INTO', 'SET']);
   }
 | 'EXPLAIN' 'PLAN' OptionalExplainPlanOptions 'FOR' 'CURSOR'
   {
     parser.suggestKeywords(['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'MERGE']);
   }
 | 'EXPLAIN' 'PLAN' 'SET' 'CURSOR'
   {
     parser.suggestKeywords(['STATEMENT_ID']);
   }
 | 'EXPLAIN' 'PLAN' 'INTO' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'EXPLAIN' 'PLAN' OptionalExplainPlanOptions 'FOR' QuerySpecification_EDIT
 | 'EXPLAIN' 'PLAN' OptionalExplainPlanOptions 'FOR' DataManipulation_EDIT
 ;
