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

OptionalLimitClause
 :
 | LimitClause
 ;

LimitClause
 : 'OFFSET' UnsignedNumericLiteral RowOrRows OptionalFetchClause
 | FetchClause
 ;

OptionalFetchClause
 :
 | FetchClause
 ;

FetchClause
 : 'FETCH' OptionalFirstOrNext UnsignedNumericLiteral 'PERCENT' RowOrRows OnlyOrWithTies
 | 'FETCH' OptionalFirstOrNext UnsignedNumericLiteral RowOrRows OnlyOrWithTies
 | 'FETCH' OptionalFirstOrNext RowOrRows OnlyOrWithTies
 ;

OptionalFirstOrNext
 :
 | 'FIRST'
 | 'NEXT'
 ;

RowOrRows
 : 'ROW'
 | 'ROWS'
 ;

OnlyOrWithTies
 : 'ONLY'
 | 'WITH' 'TIES'
 ;

LimitClause_EDIT
 : 'OFFSET' 'CURSOR'
   {
     parser.suggestKeywords(['ROW', 'ROWS']);
   }
 | 'OFFSET' UnsignedNumericLiteral 'CURSOR'
   {
     parser.suggestKeywords(['ROW', 'ROWS']);
   }
 | 'OFFSET' UnsignedNumericLiteral RowOrRows 'CURSOR'
   {
     parser.suggestKeywords(['FETCH']);
   }
 | 'FETCH' OptionalFirstOrNext 'CURSOR'
   {
     parser.suggestKeywords(['FIRST', 'NEXT', 'ROW', 'ROWS']);
   }
 | 'FETCH' OptionalFirstOrNext UnsignedNumericLiteral 'CURSOR'
   {
     parser.suggestKeywords(['PERCENT', 'ROW', 'ROWS']);
   }
 | 'FETCH' OptionalFirstOrNext UnsignedNumericLiteral 'PERCENT' 'CURSOR'
   {
     parser.suggestKeywords(['ROW', 'ROWS']);
   }
 | 'FETCH' OptionalFirstOrNext UnsignedNumericLiteral RowOrRows 'CURSOR'
   {
     parser.suggestKeywords(['ONLY', 'WITH TIES']);
   }
 | 'FETCH' OptionalFirstOrNext UnsignedNumericLiteral 'PERCENT' RowOrRows 'CURSOR'
   {
     parser.suggestKeywords(['ONLY', 'WITH TIES']);
   }
 | 'FETCH' OptionalFirstOrNext RowOrRows 'CURSOR'
   {
     parser.suggestKeywords(['ONLY', 'WITH TIES']);
   }
 ;
