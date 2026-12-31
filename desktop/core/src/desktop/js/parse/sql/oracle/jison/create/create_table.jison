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
 : TableDefinition
 ;

DataDefinition_EDIT
 : TableDefinition_EDIT
 ;

TableDefinition
 : 'CREATE' 'TABLE' OptionalIfNotExists TableDefinitionRightPart
 | 'CREATE' 'GLOBAL' 'TEMPORARY' 'TABLE' OptionalIfNotExists TableDefinitionRightPart
 ;

TableDefinition_EDIT
 : 'CREATE' 'TABLE' OptionalIfNotExists TableDefinitionRightPart_EDIT
 | 'CREATE' 'GLOBAL' 'TEMPORARY' 'TABLE' OptionalIfNotExists TableDefinitionRightPart_EDIT
 | 'CREATE' 'TABLE' OptionalIfNotExists 'CURSOR'
   {
     if (!$3) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
   }
 | 'CREATE' 'GLOBAL' 'TEMPORARY' 'TABLE' OptionalIfNotExists 'CURSOR'
   {
     if (!$5) {
       parser.suggestKeywords(['IF NOT EXISTS']);
     }
   }
 | 'CREATE' 'TABLE' OptionalIfNotExists_EDIT
 | 'CREATE' 'GLOBAL' 'TEMPORARY' 'TABLE' OptionalIfNotExists_EDIT
 ;

TableDefinitionRightPart
 : TableIdentifierAndOptionalColumnSpecification OptionalPartitionedBy OptionalTableProperties OptionalAsSelectStatement
 ;

TableDefinitionRightPart_EDIT
 : TableIdentifierAndOptionalColumnSpecification_EDIT OptionalPartitionedBy OptionalTableProperties OptionalAsSelectStatement
 | TableIdentifierAndOptionalColumnSpecification PartitionedBy_EDIT OptionalTableProperties OptionalAsSelectStatement
 | TableIdentifierAndOptionalColumnSpecification OptionalPartitionedBy TableProperties_EDIT OptionalAsSelectStatement
 | TableIdentifierAndOptionalColumnSpecification OptionalPartitionedBy OptionalTableProperties OptionalAsSelectStatement_EDIT
 | TableIdentifierAndOptionalColumnSpecification OptionalPartitionedBy OptionalTableProperties 'CURSOR'
   {
     var keywords = [];
     if (!$2) {
       keywords.push({ value: 'PARTITION BY', weight: 10 });
     }
     keywords.push({ value: 'TABLESPACE', weight: 3 });
     keywords.push({ value: 'STORAGE', weight: 2 });
     keywords.push({ value: 'AS', weight: 1 });
     parser.suggestKeywords(keywords);
   }
 ;

TableIdentifierAndOptionalColumnSpecification
 : SchemaQualifiedIdentifier OptionalColumnSpecifications
   {
     parser.addNewTableLocation(@1, $1, $2);
     $$ = $2;
   }
 ;

TableIdentifierAndOptionalColumnSpecification_EDIT
 : SchemaQualifiedIdentifier OptionalColumnSpecifications_EDIT
 | SchemaQualifiedIdentifier_EDIT OptionalColumnSpecifications
 ;

OptionalColumnSpecifications
 :
 | ParenthesizedColumnSpecificationList
 ;

OptionalColumnSpecifications_EDIT
 : ParenthesizedColumnSpecificationList_EDIT
 ;

ParenthesizedColumnSpecificationList
 : '(' TableElementList ')'
   {
     $$ = $2.filter(function (item) {
       return item && item.identifier;
     });
   }
 ;

ParenthesizedColumnSpecificationList_EDIT
 : '(' TableElementList_EDIT RightParenthesisOrError
 | '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns();
     parser.suggestKeywords(parser.getColumnDataTypeKeywords());
   }
 | '(' TableElementList ',' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns();
     parser.suggestKeywords(parser.getColumnDataTypeKeywords());
   }
 ;

TableElementList
 : TableElement                              -> [$1]
 | TableElementList ',' TableElement         -> $1.concat([$3])
 ;

TableElementList_EDIT
 : TableElement_EDIT
 | TableElement_EDIT ',' TableElementList
 | TableElementList ',' TableElement_EDIT
 | TableElementList ',' TableElement_EDIT ',' TableElementList
 | TableElement 'CURSOR'
   {
     parser.checkForKeywords($1);
   }
 | TableElement 'CURSOR' ',' TableElementList
   {
     parser.checkForKeywords($1);
   }
 | TableElementList ',' TableElement 'CURSOR'
   {
     parser.checkForKeywords($3);
   }
 | TableElementList ',' TableElement 'CURSOR' ',' TableElementList
   {
     parser.checkForKeywords($3);
   }
 ;

TableElement
 : ColumnSpecification
 | TableConstraint
 ;

TableElement_EDIT
 : ColumnSpecification_EDIT
 | TableConstraint_EDIT
 ;

ColumnSpecification
 : ColumnIdentifier ColumnDataType OptionalColumnOptions
   {
     $$ = $1;
     $$.type = $2;
     var keywords = [];
     if (!$3['primaryKey']) {
       keywords.push('PRIMARY KEY');
     }
     if (!$3['unique']) {
       keywords.push('UNIQUE');
     }
     if (!$3['null']) {
       keywords.push('NOT NULL');
     }
     if (!$3['default']) {
       keywords.push('DEFAULT');
     }
     if (!$3['check']) {
       keywords.push('CHECK');
     }
     if (!$3['references']) {
       keywords.push('REFERENCES');
     }
     if (!$3['identity']) {
       keywords.push('GENERATED');
     }
     if (keywords.length > 0) {
       $$.suggestKeywords = keywords;
     }
   }
 ;

ColumnSpecification_EDIT
 : ColumnIdentifier 'CURSOR' OptionalColumnOptions
   {
     parser.suggestKeywords(parser.getColumnDataTypeKeywords());
   }
 | ColumnIdentifier ColumnDataType 'CURSOR' OptionalColumnOptions
   {
     parser.suggestKeywords(['NOT NULL', 'NULL', 'PRIMARY KEY', 'UNIQUE', 'DEFAULT', 'CHECK', 'REFERENCES', 'GENERATED']);
   }
 | ColumnIdentifier ColumnDataType ColumnOptions_EDIT
 ;

OptionalColumnOptions
 :                      -> {}
 | ColumnOptions
 ;

ColumnOptions
 : ColumnOption
   {
     $$ = {};
     $$[$1] = true;
   }
 | ColumnOptions ColumnOption
   {
     $1[$2] = true;
   }
 ;

ColumnOptions_EDIT
 : ColumnOption_EDIT
 | ColumnOption_EDIT ColumnOptions
 | ColumnOptions ColumnOption_EDIT
 | ColumnOptions ColumnOption_EDIT ColumnOptions
 ;

ColumnDefaultValue
 : '-' UnsignedNumericLiteral
 | '+' UnsignedNumericLiteral
 | UnsignedLiteral
 | ColumnOrArbitraryFunctionRef
 | '(' ValueExpression ')'
 ;

ColumnOption
 : 'NOT' 'NULL'                                              -> 'null'
 | 'NULL'                                                    -> 'null'
 | 'PRIMARY' 'KEY'                                           -> 'primaryKey'
 | 'UNIQUE'                                                  -> 'unique'
 | 'DEFAULT' ColumnDefaultValue                              -> 'default'
 | 'CHECK' '(' ValueExpression ')'                           -> 'check'
 | 'REFERENCES' SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList OptionalReferentialAction -> 'references'
 | 'GENERATED' IdentityClause                                -> 'identity'
 | 'CONSTRAINT' RegularOrBacktickedIdentifier ColumnConstraintBody -> 'constraint'
 ;

ColumnOption_EDIT
 : 'NOT' 'CURSOR'
   {
     parser.suggestKeywords(['NULL']);
   }
 | 'DEFAULT' 'CURSOR'
   {
     parser.valueExpressionSuggest();
   }
 | 'DEFAULT' ValueExpression_EDIT
 | 'GENERATED' 'CURSOR'
   {
     parser.suggestKeywords(['ALWAYS', 'BY DEFAULT']);
   }
 | 'GENERATED' 'ALWAYS' 'CURSOR'
   {
     parser.suggestKeywords(['AS']);
   }
 | 'GENERATED' 'BY' 'CURSOR'
   {
     parser.suggestKeywords(['DEFAULT']);
   }
 | 'GENERATED' 'BY' 'DEFAULT' 'CURSOR'
   {
     parser.suggestKeywords(['AS', 'ON']);
   }
 | 'GENERATED' IdentityClause_EDIT
 | 'CONSTRAINT' 'CURSOR'
   {
     parser.suggestKeywords(['PRIMARY KEY', 'UNIQUE', 'CHECK', 'REFERENCES']);
   }
 | 'CHECK' '(' 'CURSOR'
   {
     parser.valueExpressionSuggest();
   }
 | 'CHECK' '(' ValueExpression_EDIT RightParenthesisOrError
 ;

IdentityClause
 : OptionalAlwaysOrByDefault 'AS' 'IDENTITY' OptionalIdentityOptions
 ;

// Shares the OptionalAlwaysOrByDefault prefix with IdentityClause so that the parser
// only decides between IDENTITY and CURSOR after the AS token.
IdentityClause_EDIT
 : OptionalAlwaysOrByDefault 'AS' 'CURSOR'
   {
     parser.suggestKeywords(['IDENTITY']);
   }
 ;

OptionalAlwaysOrByDefault
 :
 | 'ALWAYS'
 | 'BY' 'DEFAULT'
 | 'BY' 'DEFAULT' 'ON' 'NULL'
 ;

OptionalIdentityOptions
 :
 | SequenceOptionList
 | '(' SequenceOptionList ')'
 ;

ColumnConstraintBody
 : 'PRIMARY' 'KEY'
 | 'UNIQUE'
 | 'NOT' 'NULL'
 | 'CHECK' '(' ValueExpression ')'
 | 'REFERENCES' SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList OptionalReferentialAction
 ;

OptionalReferentialAction
 :
 | 'ON' 'DELETE' 'CASCADE'
 | 'ON' 'DELETE' 'SET' 'NULL'
 ;

TableConstraint
 : 'CONSTRAINT' RegularOrBacktickedIdentifier TableConstraintBody
 | TableConstraintBody
 ;

TableConstraint_EDIT
 : 'CONSTRAINT' 'CURSOR'
   {
     parser.suggestKeywords(['PRIMARY KEY', 'UNIQUE', 'FOREIGN KEY', 'CHECK']);
   }
 | 'CONSTRAINT' RegularOrBacktickedIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['PRIMARY KEY', 'UNIQUE', 'FOREIGN KEY', 'CHECK']);
   }
 | 'CONSTRAINT' RegularOrBacktickedIdentifier TableConstraintBody_EDIT
 | TableConstraintBody_EDIT
 ;

TableConstraintBody
 : 'PRIMARY' 'KEY' ParenthesizedColumnList
 | 'UNIQUE' ParenthesizedColumnList
 | 'FOREIGN' 'KEY' ParenthesizedColumnList 'REFERENCES' SchemaQualifiedTableIdentifier OptionalParenthesizedColumnList OptionalReferentialAction
 | 'CHECK' '(' ValueExpression ')'
 ;

TableConstraintBody_EDIT
 : 'PRIMARY' 'CURSOR'
   {
     parser.suggestKeywords(['KEY']);
   }
 | 'PRIMARY' 'KEY' 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'PRIMARY' 'KEY' ParenthesizedColumnList_EDIT
 | 'UNIQUE' 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'UNIQUE' ParenthesizedColumnList_EDIT
 | 'FOREIGN' 'CURSOR'
   {
     parser.suggestKeywords(['KEY']);
   }
 | 'FOREIGN' 'KEY' 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'FOREIGN' 'KEY' ParenthesizedColumnList 'CURSOR'
   {
     parser.suggestKeywords(['REFERENCES']);
   }
 | 'FOREIGN' 'KEY' ParenthesizedColumnList 'REFERENCES' 'CURSOR'
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'FOREIGN' 'KEY' ParenthesizedColumnList 'REFERENCES' SchemaQualifiedTableIdentifier 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'CHECK' '(' 'CURSOR'
   {
     parser.valueExpressionSuggest();
   }
 | 'CHECK' '(' ValueExpression_EDIT RightParenthesisOrError
 ;

ColumnDataType
 : PrimitiveType
 ;

OptionalPartitionedBy
 :
 | PartitionedBy
 ;

PartitionedBy
 : 'PARTITION' 'BY' PartitionMethod
 ;

PartitionMethod
 : 'RANGE' ParenthesizedColumnList ParenthesizedRangePartitionList
 | 'RANGE' ParenthesizedColumnList SubPartitionedBy ParenthesizedRangePartitionList
 | 'LIST' ParenthesizedColumnList ParenthesizedListPartitionList
 | 'LIST' ParenthesizedColumnList SubPartitionedBy ParenthesizedListPartitionList
 | 'HASH' ParenthesizedColumnList OptionalHashPartitions
 | 'HASH' ParenthesizedColumnList ParenthesizedHashPartitionList
 ;

// Composite partitioning, e.g. PARTITION BY RANGE (id) SUBPARTITION BY HASH (id) SUBPARTITIONS 2
SubPartitionedBy
 : 'SUBPARTITION' 'BY' 'HASH' ParenthesizedColumnList 'SUBPARTITIONS' UnsignedNumericLiteral
 ;

ParenthesizedHashPartitionList
 : '(' HashPartitionList ')'
 ;

HashPartitionList
 : HashPartition
 | HashPartitionList ',' HashPartition
 ;

HashPartition
 : 'PARTITION' RegularOrBacktickedIdentifier OptionalHashPartitionOptions
 ;

OptionalHashPartitionOptions
 :
 | 'TABLESPACE' RegularOrBacktickedIdentifier
 ;

OptionalHashPartitions
 :
 | 'PARTITIONS' UnsignedNumericLiteral
 ;

ParenthesizedRangePartitionList
 : '(' RangePartitionList ')'
 ;

RangePartitionList
 : RangePartition
 | RangePartitionList ',' RangePartition
 ;

RangePartition
 : 'PARTITION' RegularOrBacktickedIdentifier 'VALUES' 'LESS' 'THAN' '(' RangePartitionValue ')'
 ;

RangePartitionValue
 : ValueExpression
 | 'MAXVALUE'
 ;

ParenthesizedListPartitionList
 : '(' ListPartitionList ')'
 ;

ListPartitionList
 : ListPartition
 | ListPartitionList ',' ListPartition
 ;

ListPartition
 : 'PARTITION' RegularOrBacktickedIdentifier 'VALUES' '(' ListPartitionValueList ')'
 ;

ListPartitionValueList
 : ListPartitionValue
 | ListPartitionValueList ',' ListPartitionValue
 ;

ListPartitionValue
 : ValueExpression
 | 'DEFAULT'
 ;

PartitionedBy_EDIT
 : 'PARTITION' 'CURSOR'
   {
     parser.suggestKeywords(['BY']);
   }
 | 'PARTITION' 'BY' 'CURSOR'
   {
     parser.suggestKeywords(['RANGE', 'LIST', 'HASH']);
   }
 | 'PARTITION' 'BY' 'RANGE' 'CURSOR'
   {
     parser.suggestColumns();
   }
 | 'PARTITION' 'BY' 'LIST' 'CURSOR'
   {
     parser.suggestColumns();
   }
 | 'PARTITION' 'BY' 'HASH' 'CURSOR'
   {
     parser.suggestColumns();
   }
 | 'PARTITION' 'BY' 'RANGE' '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns({ tables: [{ identifierChain: parser.getNewTableIdentifierChain() }] });
     parser.yy.result.suggestColumns.linked = true;
   }
 | 'PARTITION' 'BY' 'LIST' '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns({ tables: [{ identifierChain: parser.getNewTableIdentifierChain() }] });
     parser.yy.result.suggestColumns.linked = true;
   }
 | 'PARTITION' 'BY' 'HASH' '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestColumns({ tables: [{ identifierChain: parser.getNewTableIdentifierChain() }] });
     parser.yy.result.suggestColumns.linked = true;
   }
 | 'PARTITION' 'BY' 'RANGE' ParenthesizedColumnList '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestKeywords(['PARTITION']);
   }
 | 'PARTITION' 'BY' 'LIST' ParenthesizedColumnList '(' AnyCursor RightParenthesisOrError
   {
     parser.suggestKeywords(['PARTITION']);
   }
 | 'PARTITION' 'BY' 'RANGE' ParenthesizedColumnList_EDIT
 | 'PARTITION' 'BY' 'LIST' ParenthesizedColumnList_EDIT
 | 'PARTITION' 'BY' 'HASH' ParenthesizedColumnList_EDIT
 | 'PARTITION' 'BY' 'RANGE' ParenthesizedColumnList 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'PARTITION' 'BY' 'LIST' ParenthesizedColumnList 'CURSOR'
   {
     parser.suggestKeywords(['(']);
   }
 | 'PARTITION' 'BY' 'HASH' ParenthesizedColumnList 'CURSOR'
   {
     parser.suggestKeywords(['PARTITIONS']);
   }
 | 'PARTITION' 'BY' PartitionMethod OptionalHashPartitions 'CURSOR'
   {
     parser.suggestKeywords(['TABLESPACE', 'STORAGE', 'AS']);
   }
 ;

OptionalTableProperties
 :
 | TableProperties
 ;

TableProperties
 : TableProperty
 | TableProperties TableProperty
 ;

TableProperty
 : 'TABLESPACE' RegularOrBacktickedIdentifier
 | 'STORAGE' '(' StorageOptionList ')'
 | 'ENABLE' 'ROW' 'MOVEMENT'
 | 'DISABLE' 'ROW' 'MOVEMENT'
 | 'ON' 'COMMIT' 'PRESERVE' 'ROWS'
 | 'ON' 'COMMIT' 'DELETE' 'ROWS'
 | RegularIdentifier
 ;

TableProperties_EDIT
 : TableProperty_EDIT
 | TableProperty_EDIT TableProperties
 | TableProperties TableProperty_EDIT
 | TableProperties TableProperty_EDIT TableProperties
 ;

TableProperty_EDIT
 : 'TABLESPACE' 'CURSOR'
   {
     parser.suggestDatabases();
   }
 | 'STORAGE' '(' 'CURSOR'
   {
     parser.suggestKeywords(['INITIAL', 'NEXT', 'MINEXTENTS', 'MAXEXTENTS', 'PCTINCREASE', 'BUFFER_POOL']);
   }
 | 'STORAGE' '(' StorageOptionList_EDIT
 ;

StorageOptionList
 : StorageToken
 | StorageOptionList StorageToken
 ;

StorageOptionList_EDIT
 : StorageToken_EDIT
 | StorageToken_EDIT StorageOptionList
 | StorageOptionList StorageToken_EDIT
 | StorageOptionList StorageToken_EDIT StorageOptionList
 ;

StorageToken
 : RegularIdentifier
 | 'NEXT'
 | UnsignedNumericLiteral
 ;

StorageToken_EDIT
 : AnyCursor
   {
     parser.suggestKeywords(['INITIAL', 'NEXT', 'MINEXTENTS', 'MAXEXTENTS', 'PCTINCREASE', 'BUFFER_POOL']);
   }
 ;

OptionalAsSelectStatement
 :
 | 'AS' CommitLocations QuerySpecification
 ;

OptionalAsSelectStatement_EDIT
 : 'AS' CommitLocations 'CURSOR'
   {
     parser.suggestKeywords(['SELECT']);
   }
 | 'AS' CommitLocations QuerySpecification_EDIT
 ;

CommitLocations
 : /* empty */
   {
     parser.commitLocations();
   }
 ;
