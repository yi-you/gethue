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
 : SequenceDefinition
 ;

DataDefinition_EDIT
 : SequenceDefinition_EDIT
 ;

SequenceDefinition
 : 'CREATE' 'SEQUENCE' OptionalIfNotExists SchemaQualifiedIdentifier OptionalSequenceOptions
 ;

OptionalSequenceOptions
 :
 | SequenceOptionList
 ;

SequenceOptionList
 : SequenceOption
 | SequenceOptionList SequenceOption
 ;

SequenceOption
 : 'START' OptionalWith SignedInteger
 | 'INCREMENT' OptionalBy SignedInteger
 | 'MINVALUE' SignedInteger
 | 'MAXVALUE' SignedInteger
 | 'NOMINVALUE'
 | 'NOMAXVALUE'
 | 'CYCLE'
 | 'NOCYCLE'
 | 'CACHE' UnsignedNumericLiteral
 | 'NOCACHE'
 | 'ORDER'
 | 'NOORDER'
 | 'NOPARTITION'
 ;

SequenceDefinition_EDIT
 : 'CREATE' 'SEQUENCE' OptionalIfNotExists 'CURSOR'
   {
     if (!$3) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' 'SEQUENCE' OptionalIfNotExists_EDIT
 | 'CREATE' 'SEQUENCE' OptionalIfNotExists SchemaQualifiedIdentifier_EDIT
 | 'CREATE' 'SEQUENCE' OptionalIfNotExists SchemaQualifiedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['START WITH', 'INCREMENT BY', 'MINVALUE', 'MAXVALUE', 'CYCLE', 'NOCYCLE', 'CACHE', 'NOCACHE', 'ORDER', 'NOORDER']);
   }
 | 'CREATE' 'SEQUENCE' OptionalIfNotExists SchemaQualifiedIdentifier OptionalSequenceOptions 'CURSOR'
   {
     parser.suggestKeywords(['START WITH', 'INCREMENT BY', 'MINVALUE', 'MAXVALUE', 'CYCLE', 'NOCYCLE', 'CACHE', 'NOCACHE', 'ORDER', 'NOORDER']);
   }
 | 'CREATE' 'SEQUENCE' OptionalIfNotExists SchemaQualifiedIdentifier SequenceOptionList_EDIT
 ;

SequenceOptionList_EDIT
 : SequenceOption_EDIT
 | SequenceOption_EDIT SequenceOptionList
 | SequenceOptionList SequenceOption_EDIT
 | SequenceOptionList SequenceOption_EDIT SequenceOptionList
 ;

SequenceOption_EDIT
 : 'START' 'CURSOR'
   {
     parser.suggestKeywords(['WITH']);
   }
 | 'INCREMENT' 'CURSOR'
   {
     parser.suggestKeywords(['BY']);
   }
 ;
