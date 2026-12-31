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

// ============================================================================================
// PL/SQL grammar module (anonymous blocks, stored subprograms, packages, triggers, type bodies)
// ============================================================================================

PlSqlTopLevelStatement
 : PlSqlBlock
 | PlSqlCreateStatement
 ;

PlSqlTopLevelStatement_EDIT
 : PlSqlBlock_EDIT
 | PlSqlCreateStatement_EDIT
 ;

// ------------------------------------ Names and types ------------------------------------

PlSqlQualifiedName
 : RegularOrBacktickedIdentifier
 | PlSqlQualifiedName '.' RegularOrBacktickedIdentifier
 ;

PlSqlQualifiedNameList
 : PlSqlQualifiedName
 | PlSqlQualifiedNameList ',' PlSqlQualifiedName
 ;

PlSqlTypeSpec
 : PrimitiveType
 | PlSqlQualifiedName
 | PlSqlQualifiedName PERCENT_TYPE
 | PlSqlQualifiedName PERCENT_ROWTYPE
 ;

OptionalPlSqlNotNull
 :
 | 'NOT' 'NULL'
 ;

PlSqlDefaultValue
 : 'DEFAULT' ValueExpression
 | ':=' ValueExpression
 ;

OptionalPlSqlDefaultValue
 :
 | PlSqlDefaultValue
 ;

// ------------------------------------ Declarations ------------------------------------

PlSqlDeclaration
 : PlSqlVariableDeclaration ';'
 | PlSqlExceptionDeclaration ';'
 | PlSqlCursorDeclaration ';'
 | PlSqlSubtypeDeclaration ';'
 | PlSqlRecordTypeDeclaration ';'
 | PlSqlCollectionTypeDeclaration ';'
 | PlSqlRefCursorTypeDeclaration ';'
 | PlSqlPragmaDeclaration ';'
 | PlSqlStoredSubprogram ';'
 ;

PlSqlDeclarations
 : PlSqlDeclaration
 | PlSqlDeclarations PlSqlDeclaration
 ;

OptionalPlSqlDeclarations
 :
 | PlSqlDeclarations
 ;

PlSqlVariableDeclaration
 : RegularOrBacktickedIdentifier PlSqlTypeSpec OptionalPlSqlNotNull OptionalPlSqlDefaultValue
 | RegularOrBacktickedIdentifier 'CONSTANT' PlSqlTypeSpec OptionalPlSqlNotNull PlSqlDefaultValue
 ;

PlSqlExceptionDeclaration
 : RegularOrBacktickedIdentifier 'EXCEPTION'
 ;

OptionalPlSqlCursorReturn
 :
 | 'RETURN' PlSqlTypeSpec
 ;

PlSqlCursorDeclaration
 : 'PLSQL_CURSOR' PlSqlQualifiedName OptionalPlSqlParameterList OptionalPlSqlCursorReturn 'IS' QuerySpecification
 ;

PlSqlSubtypeDeclaration
 : 'SUBTYPE' RegularOrBacktickedIdentifier 'IS' PlSqlTypeSpec OptionalPlSqlSubtypeConstraint
 ;

OptionalPlSqlSubtypeConstraint
 :
 | 'NOT' 'NULL'
 | 'RANGE' ValueExpression '..' ValueExpression
 ;

PlSqlRecordTypeDeclaration
 : 'TYPE' RegularOrBacktickedIdentifier 'IS' 'RECORD' '(' PlSqlRecordFieldList ')'
 ;

PlSqlRecordFieldList
 : PlSqlRecordField
 | PlSqlRecordFieldList ',' PlSqlRecordField
 ;

PlSqlRecordField
 : RegularOrBacktickedIdentifier PlSqlTypeSpec OptionalPlSqlNotNull OptionalPlSqlDefaultValue
 ;

OptionalPlSqlIndexBy
 :
 | 'INDEX' 'BY' PlSqlTypeSpec
 ;

PlSqlCollectionTypeDeclaration
 : 'TYPE' RegularOrBacktickedIdentifier 'IS' 'TABLE' 'OF' PlSqlTypeSpec OptionalPlSqlNotNull OptionalPlSqlIndexBy
 | 'TYPE' RegularOrBacktickedIdentifier 'IS' 'VARRAY' '(' 'UNSIGNED_INTEGER' ')' 'OF' PlSqlTypeSpec OptionalPlSqlNotNull
 ;

PlSqlRefCursorTypeDeclaration
 : 'TYPE' RegularOrBacktickedIdentifier 'IS' 'REF' 'PLSQL_CURSOR' OptionalPlSqlCursorReturn
 ;

PlSqlPragmaDeclaration
 : 'PRAGMA' RegularOrBacktickedIdentifier OptionalPlSqlPragmaArguments
 ;

OptionalPlSqlPragmaArguments
 :
 | '(' ValueExpressionList ')'
 ;

// ------------------------------------ Parameters ------------------------------------

OptionalPlSqlParameterList
 :
 | '(' PlSqlParameterList ')'
 ;

PlSqlParameterList
 : PlSqlParameter
 | PlSqlParameterList ',' PlSqlParameter
 ;

PlSqlParameter
 : RegularOrBacktickedIdentifier OptionalPlSqlParameterMode PlSqlTypeSpec OptionalPlSqlParameterDefault
 | PlSqlTypeSpec
 ;

OptionalPlSqlParameterMode
 :
 | 'IN'
 | 'OUT'
 | 'INOUT'
 | 'IN' 'OUT'
 | 'IN' 'NOCOPY'
 | 'OUT' 'NOCOPY'
 | 'IN' 'OUT' 'NOCOPY'
 ;

OptionalPlSqlParameterDefault
 :
 | 'DEFAULT' ValueExpression
 | ':=' ValueExpression
 ;

OptionalPlSqlAuthidClause
 :
 | 'AUTHID' RegularOrBacktickedIdentifier
 ;

// ------------------------------------ Subprograms ------------------------------------

PlSqlProcedureHeading
 : 'PROCEDURE' PlSqlQualifiedName OptionalPlSqlParameterList
 ;

PlSqlFunctionHeading
 : 'FUNCTION' PlSqlQualifiedName OptionalPlSqlParameterList 'RETURN' PlSqlTypeSpec
 ;

PlSqlSubprogramOptions
 :
 | PlSqlSubprogramOptionList
 ;

PlSqlSubprogramOptionList
 : PlSqlSubprogramOption
 | PlSqlSubprogramOptionList PlSqlSubprogramOption
 ;

PlSqlSubprogramOption
 : 'AUTHID' RegularOrBacktickedIdentifier
 | 'DETERMINISTIC'
 | 'PIPELINED'
 | 'PARALLEL_ENABLE'
 | 'RESULT_CACHE'
 ;

PlSqlIsOrAs
 : 'IS'
 | 'AS'
 ;

OptionalPlSqlImplementation
 :
 | PlSqlIsOrAs PlSqlImplementation
 ;

PlSqlImplementation
 : PlSqlBlockBody
 | PlSqlDeclarations PlSqlBlockBody
 ;

PlSqlMethodModifiers
 : PlSqlMethodModifier
 | PlSqlMethodModifiers PlSqlMethodModifier
 ;

PlSqlMethodModifier
 : RegularOrBacktickedIdentifier
 | 'ORDER'
 ;

PlSqlStoredSubprogram
 : PlSqlProcedureHeading PlSqlSubprogramOptions OptionalPlSqlImplementation
 | PlSqlFunctionHeading PlSqlSubprogramOptions OptionalPlSqlImplementation
 | PlSqlMethodModifiers PlSqlProcedureHeading PlSqlSubprogramOptions OptionalPlSqlImplementation
 | PlSqlMethodModifiers PlSqlFunctionHeading PlSqlSubprogramOptions OptionalPlSqlImplementation
 ;

// ------------------------------------ Blocks ------------------------------------

PlSqlBlock
 : PlSqlBlockBody
 | 'DECLARE' PlSqlDeclarations PlSqlBlockBody
 ;

PlSqlBlockBody
 : 'BEGIN' PlSqlStatements OptionalPlSqlExceptionHandler 'END' OptionalPlSqlEndLabel
 ;

PlSqlLabelIdentifier
 : RegularOrBacktickedIdentifier
 | 'OUTER'
 ;

OptionalPlSqlEndLabel
 :
 | PlSqlLabelIdentifier
 ;

OptionalPlSqlExceptionHandler
 :
 | 'EXCEPTION' PlSqlExceptionHandlerList
 ;

PlSqlExceptionHandlerList
 : PlSqlExceptionHandler
 | PlSqlExceptionHandlerList PlSqlExceptionHandler
 ;

PlSqlExceptionHandler
 : 'WHEN' PlSqlExceptionConditionList 'THEN' PlSqlStatements
 ;

PlSqlExceptionConditionList
 : PlSqlExceptionCondition
 | PlSqlExceptionConditionList 'OR' PlSqlExceptionCondition
 ;

PlSqlExceptionCondition
 : RegularOrBacktickedIdentifier
 | 'OTHERS'
 ;

PlSqlStatements
 : PlSqlStatement
 | PlSqlStatements PlSqlStatement
 ;

// ------------------------------------ Statements ------------------------------------

PlSqlStatement
 : PlSqlBlock ';'
 | PlSqlEmbeddedSql ';'
 | PlSqlIdentifierStatement
 | PlSqlIfStatement
 | PlSqlCaseStatement
 | PlSqlLoopStatement
 | PlSqlWhileStatement
 | PlSqlForStatement
 | PlSqlForallStatement
 | PlSqlExitStatement
 | PlSqlContinueStatement
 | PlSqlGotoStatement
 | PlSqlNullStatement
 | PlSqlReturnStatement
 | PlSqlRaiseStatement
 | PlSqlOpenStatement
 | PlSqlFetchStatement
 | PlSqlCloseStatement
 | PlSqlExecuteImmediateStatement
 | PlSqlPipeRowStatement
 | PlSqlLabeledStatement
 ;

PlSqlLabeledStatement
 : '<<' PlSqlLabelIdentifier '>>' PlSqlStatement
 ;

PlSqlEmbeddedSql
 : QuerySpecification
 | DataManipulation
 | PlSqlSelectIntoStatement
 | PlSqlTransactionStatement
 ;

PlSqlSelectIntoStatement
 : 'SELECT' OptionalAllOrDistinct SelectList PlSqlIntoClause TableExpression
   {
     parser.addClauseLocation('selectList', parser.firstDefined($2, @2, $1, @1), @3);
   }
 ;

PlSqlIntoClause
 : 'INTO' PlSqlIntoTargetList
 | 'BULK' 'COLLECT' 'INTO' PlSqlIntoTargetList
 | 'COLLECT' 'INTO' PlSqlIntoTargetList
 ;

PlSqlIntoTargetList
 : PlSqlIntoTarget
 | PlSqlIntoTargetList ',' PlSqlIntoTarget
 ;

PlSqlIntoTarget
 : RegularOrBacktickedIdentifier
 | 'BIND_VARIABLE'
 | PlSqlIntoTarget '.' RegularOrBacktickedIdentifier
 | PlSqlIntoTarget '(' ValueExpressionList ')'
 ;

PlSqlTransactionStatement
 : 'COMMIT' OptionalPlSqlTransactionWork
 | 'ROLLBACK' OptionalPlSqlTransactionWork OptionalPlSqlRollbackTo
 | 'SAVEPOINT' RegularOrBacktickedIdentifier
 ;

OptionalPlSqlTransactionWork
 :
 | 'WORK'
 ;

OptionalPlSqlRollbackTo
 :
 | 'TO' RegularOrBacktickedIdentifier
 | 'TO' 'SAVEPOINT' RegularOrBacktickedIdentifier
 ;

PlSqlIdentifierStatement
 : PlSqlReference ':=' ValueExpression ';'
 | PlSqlReference ';'
 ;

PlSqlReference
 : RegularOrBacktickedIdentifier
 | 'BIND_VARIABLE'
 | PlSqlReference '.' RegularOrBacktickedIdentifier
 | PlSqlReference '(' OptionalPlSqlArgumentList ')'
 ;

OptionalPlSqlArgumentList
 :
 | PlSqlArgumentList
 ;

PlSqlArgumentList
 : PlSqlArgument
 | PlSqlArgumentList ',' PlSqlArgument
 ;

PlSqlArgument
 : ValueExpression
 | RegularOrBacktickedIdentifier '=>' ValueExpression
 ;

PlSqlIfStatement
 : 'IF' ValueExpression 'THEN' PlSqlStatements OptionalPlSqlElsifParts OptionalPlSqlElsePart 'END' 'IF' ';'
 ;

OptionalPlSqlElsifParts
 :
 | PlSqlElsifParts
 ;

PlSqlElsifParts
 : PlSqlElsifPart
 | PlSqlElsifParts PlSqlElsifPart
 ;

PlSqlElsifPart
 : 'ELSIF' ValueExpression 'THEN' PlSqlStatements
 ;

OptionalPlSqlElsePart
 :
 | 'ELSE' PlSqlStatements
 ;

PlSqlCaseStatement
 : 'CASE' PlSqlCaseWhenPartList OptionalPlSqlElsePart 'END' 'CASE' ';'
 | 'CASE' ValueExpression PlSqlCaseWhenPartList OptionalPlSqlElsePart 'END' 'CASE' ';'
 ;

PlSqlCaseWhenPartList
 : PlSqlCaseWhenPart
 | PlSqlCaseWhenPartList PlSqlCaseWhenPart
 ;

PlSqlCaseWhenPart
 : 'WHEN' ValueExpression 'THEN' PlSqlStatements
 ;

PlSqlLoopStatement
 : 'LOOP' PlSqlStatements 'END' 'LOOP' OptionalPlSqlEndLabel ';'
 ;

PlSqlWhileStatement
 : 'WHILE' ValueExpression 'LOOP' PlSqlStatements 'END' 'LOOP' OptionalPlSqlEndLabel ';'
 ;

PlSqlForStatement
 : 'FOR' RegularOrBacktickedIdentifier 'IN' OptionalPlSqlReverse PlSqlForRange 'LOOP' PlSqlStatements 'END' 'LOOP' OptionalPlSqlEndLabel ';'
 ;

OptionalPlSqlReverse
 :
 | 'REVERSE'
 ;

PlSqlForRange
 : ValueExpression '..' ValueExpression
 | ValueExpression
 ;

PlSqlForallStatement
 : 'FORALL' RegularOrBacktickedIdentifier 'IN' PlSqlForallBounds PlSqlEmbeddedDml ';'
 ;

PlSqlForallBounds
 : ValueExpression '..' ValueExpression
 | 'INDICES' 'OF' PlSqlReference
 | 'VALUES' 'OF' PlSqlReference
 ;

PlSqlEmbeddedDml
 : QuerySpecification
 | DataManipulation
 ;

PlSqlExitStatement
 : 'EXIT' ';'
 | 'EXIT' PlSqlLabelIdentifier ';'
 | 'EXIT' 'WHEN' ValueExpression ';'
 | 'EXIT' PlSqlLabelIdentifier 'WHEN' ValueExpression ';'
 ;

PlSqlContinueStatement
 : 'CONTINUE' ';'
 | 'CONTINUE' PlSqlLabelIdentifier ';'
 | 'CONTINUE' 'WHEN' ValueExpression ';'
 | 'CONTINUE' PlSqlLabelIdentifier 'WHEN' ValueExpression ';'
 ;

PlSqlGotoStatement
 : 'GOTO' RegularOrBacktickedIdentifier ';'
 ;

PlSqlNullStatement
 : 'NULL' ';'
 ;

PlSqlReturnStatement
 : 'RETURN' ';'
 | 'RETURN' ValueExpression ';'
 ;

PlSqlRaiseStatement
 : 'RAISE' ';'
 | 'RAISE' PlSqlQualifiedName ';'
 ;

PlSqlOpenStatement
 : 'OPEN' PlSqlReference ';'
 | 'OPEN' PlSqlReference 'FOR' QuerySpecification ';'
 | 'OPEN' PlSqlReference 'FOR' ValueExpression OptionalPlSqlUsingClause ';'
 ;

PlSqlFetchStatement
 : 'FETCH' PlSqlReference 'INTO' PlSqlIntoTargetList ';'
 | 'FETCH' PlSqlReference 'BULK' 'COLLECT' 'INTO' PlSqlIntoTargetList ';'
 | 'FETCH' PlSqlReference 'INTO' PlSqlIntoTargetList 'LIMIT' ValueExpression ';'
 | 'FETCH' PlSqlReference 'BULK' 'COLLECT' 'INTO' PlSqlIntoTargetList 'LIMIT' ValueExpression ';'
 ;

PlSqlCloseStatement
 : 'CLOSE' PlSqlReference ';'
 ;

OptionalPlSqlUsingClause
 :
 | PlSqlUsingClause
 ;

PlSqlUsingClause
 : 'USING' PlSqlUsingList
 ;

PlSqlUsingList
 : PlSqlUsingItem
 | PlSqlUsingList ',' PlSqlUsingItem
 ;

PlSqlUsingItem
 : OptionalPlSqlBindMode ValueExpression
 ;

OptionalPlSqlBindMode
 :
 | 'IN'
 | 'OUT'
 | 'IN' 'OUT'
 ;

PlSqlExecuteImmediateStatement
 : 'EXECUTE' 'IMMEDIATE' ValueExpression PlSqlExecuteImmediateRest ';'
 ;

PlSqlExecuteImmediateRest
 :
 | PlSqlIntoClause OptionalPlSqlUsingClause
 | PlSqlUsingClause
 | PlSqlUsingClause 'RETURNING' 'INTO' PlSqlIntoTargetList
 | 'RETURNING' 'INTO' PlSqlIntoTargetList
 ;

PlSqlPipeRowStatement
 : 'PIPE' 'ROW' '(' ValueExpression ')' ';'
 ;

// ------------------------------- Stored program creation -------------------------------

OptionalPlSqlEditionable
 :
 | 'EDITIONABLE'
 | 'NONEDITIONABLE'
 ;

OptionalPlSqlPackageBody
 :
 | 'BODY'
 ;

PlSqlCreateStatement
 : 'CREATE' OptionalOrReplace OptionalPlSqlEditionable PlSqlStoredSubprogram
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable PlSqlTriggerDeclaration
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable PlSqlPackageDeclaration
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable PlSqlTypeBodyDeclaration
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable PlSqlTypeSpecDeclaration
 ;

PlSqlTypeSpecDeclaration
 : 'TYPE' PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs PlSqlTypeSpecBody
 ;

PlSqlTypeSpecBody
 : 'OBJECT' '(' ')'
 | 'OBJECT' '(' PlSqlTypeSpecMemberList ')'
 | '(' ')'
 | '(' PlSqlTypeSpecMemberList ')'
 | 'TABLE' 'OF' PlSqlTypeSpec OptionalPlSqlNotNull OptionalPlSqlIndexBy
 | 'VARRAY' '(' 'UNSIGNED_INTEGER' ')' 'OF' PlSqlTypeSpec OptionalPlSqlNotNull
 | 'VARRAY' 'OF' PlSqlTypeSpec OptionalPlSqlNotNull
 ;

PlSqlTypeSpecMemberList
 : PlSqlTypeSpecMember
 | PlSqlTypeSpecMemberList ',' PlSqlTypeSpecMember
 ;

PlSqlTypeSpecMember
 : RegularOrBacktickedIdentifier PlSqlAttributeTypeSpec OptionalPlSqlNotNull
 | RegularOrBacktickedIdentifier PlSqlFunctionHeading PlSqlOptionalSemicolon
 | RegularOrBacktickedIdentifier PlSqlProcedureHeading PlSqlOptionalSemicolon
 | PlSqlFunctionHeading PlSqlOptionalSemicolon
 | PlSqlProcedureHeading PlSqlOptionalSemicolon
 ;

// Attribute types in a type spec: a bare unqualified name is excluded so that
// "MEMBER FUNCTION f ..." is not parsed as an attribute named MEMBER of type FUNCTION.
PlSqlAttributeTypeSpec
 : PrimitiveType
 | PlSqlQualifiedName PERCENT_TYPE
 | PlSqlQualifiedName PERCENT_ROWTYPE
 | PlSqlQualifiedName '.' RegularOrBacktickedIdentifier
 ;

PlSqlOptionalSemicolon
 :
 | ';'
 ;

PlSqlTriggerDeclaration
 : 'TRIGGER' PlSqlQualifiedName PlSqlTriggerTiming PlSqlTriggerEventList 'ON' SchemaQualifiedTableIdentifier OptionalPlSqlTriggerOptions OptionalPlSqlWhenClause PlSqlBlock
 ;

PlSqlTriggerTiming
 : 'BEFORE'
 | 'AFTER'
 | 'INSTEAD' 'OF'
 ;

PlSqlTriggerEventList
 : PlSqlTriggerEvent
 | PlSqlTriggerEventList 'OR' PlSqlTriggerEvent
 ;

PlSqlTriggerEvent
 : 'INSERT'
 | 'UPDATE' OptionalPlSqlColumnNameList
 | 'DELETE'
 ;

OptionalPlSqlColumnNameList
 :
 | 'OF' PlSqlQualifiedNameList
 ;

OptionalPlSqlTriggerOptions
 :
 | PlSqlTriggerOptionList
 ;

PlSqlTriggerOptionList
 : PlSqlTriggerOption
 | PlSqlTriggerOptionList PlSqlTriggerOption
 ;

PlSqlTriggerOption
 : 'FOR' 'EACH' 'ROW'
 | 'ENABLE'
 | 'DISABLE'
 | 'FOLLOWS' PlSqlQualifiedNameList
 ;

OptionalPlSqlWhenClause
 :
 | 'WHEN' '(' ValueExpression ')'
 ;

PlSqlPackageDeclaration
 : 'PACKAGE' OptionalPlSqlPackageBody PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs OptionalPlSqlDeclarations 'END' OptionalPlSqlEndLabel
 ;

PlSqlTypeBodyDeclaration
 : 'TYPE' 'BODY' PlSqlQualifiedName PlSqlIsOrAs OptionalPlSqlDeclarations 'END' OptionalPlSqlEndLabel
 ;

NonParenthesizedValueExpressionPrimary
 : ColumnOrArbitraryFunctionRef CURSOR_ATTRIBUTE
   {
     $$ = { types: [ 'BOOLEAN' ] };
   }
 ;

// ============================================================================================
// Autocomplete (EDIT) rules
// ============================================================================================

PlSqlStatements_EDIT
 : PlSqlStatement_EDIT
 | PlSqlStatements PlSqlStatement_EDIT
 | PlSqlStatements_EDIT PlSqlStatement
 | AnyCursor
   {
     parser.suggestKeywords(['BEGIN', 'CASE', 'CLOSE', 'COMMIT', 'CONTINUE', 'DECLARE', 'DELETE', 'EXECUTE', 'EXIT', 'FETCH', 'FORALL', 'GOTO', 'IF', 'INSERT', 'LOOP', 'MERGE', 'NULL', 'OPEN', 'PIPE', 'RAISE', 'RETURN', 'ROLLBACK', 'SAVEPOINT', 'SELECT', 'UPDATE', 'WHILE']);
   }
 | PlSqlStatements AnyCursor
   {
     parser.suggestKeywords(['BEGIN', 'CASE', 'CLOSE', 'COMMIT', 'CONTINUE', 'DECLARE', 'DELETE', 'EXECUTE', 'EXIT', 'FETCH', 'FORALL', 'GOTO', 'IF', 'INSERT', 'LOOP', 'MERGE', 'NULL', 'OPEN', 'PIPE', 'RAISE', 'RETURN', 'ROLLBACK', 'SAVEPOINT', 'SELECT', 'UPDATE', 'WHILE']);
   }
 ;

PlSqlStatement_EDIT
 : PlSqlBlock_EDIT ';'
 | PlSqlBlock_EDIT
 | PlSqlEmbeddedSql_EDIT ';'
 | PlSqlEmbeddedSql_EDIT
 | PlSqlIdentifierStatement_EDIT
 | PlSqlIfStatement_EDIT
 | PlSqlCaseStatement_EDIT
 | PlSqlLoopStatement_EDIT
 | PlSqlWhileStatement_EDIT
 | PlSqlForStatement_EDIT
 | PlSqlForallStatement_EDIT
 | PlSqlReturnStatement_EDIT
 | PlSqlRaiseStatement_EDIT
 | PlSqlOpenStatement_EDIT
 | PlSqlFetchStatement_EDIT
 | PlSqlCloseStatement_EDIT
 | PlSqlExecuteImmediateStatement_EDIT
 | PlSqlPipeRowStatement_EDIT
 ;

PlSqlEmbeddedSql_EDIT
 : QuerySpecification_EDIT
 | DataManipulation_EDIT
 ;

PlSqlIdentifierStatement_EDIT
 : PlSqlReference_EDIT ':=' ValueExpression ';'
 | PlSqlReference ':=' ValueExpression_EDIT ';'
 | PlSqlReference ':=' AnyCursor ';'
   {
     parser.valueExpressionSuggest();
   }
 | PlSqlReference ':=' AnyCursor
   {
     parser.valueExpressionSuggest();
   }
 | PlSqlReference ':=' ValueExpression
 ;

PlSqlReference_EDIT
 : AnyCursor
 | PlSqlReference '.' AnyCursor
 | PlSqlReference '(' AnyCursor ')'
 | PlSqlReference '(' AnyCursor ')' ';'
 ;

PlSqlBlock_EDIT
 : PlSqlBlockBody_EDIT
 | 'DECLARE' PlSqlDeclarations PlSqlBlockBody_EDIT
 | 'DECLARE' PlSqlDeclarations_EDIT PlSqlBlockBody
 | 'DECLARE' PlSqlDeclarations_EDIT
 ;

OptionalPlSqlBlockEnd
 :
 | 'END' OptionalPlSqlEndLabel
 ;

PlSqlBlockBody_EDIT
 : 'BEGIN' PlSqlStatements_EDIT OptionalPlSqlExceptionHandler OptionalPlSqlBlockEnd
 | 'BEGIN' PlSqlStatements OptionalPlSqlExceptionHandler_EDIT OptionalPlSqlBlockEnd
 ;

PlSqlDeclarations_EDIT
 : PlSqlDeclaration_EDIT
 | PlSqlDeclarations PlSqlDeclaration_EDIT
 | PlSqlDeclarations_EDIT PlSqlDeclaration
 | AnyCursor
   {
     parser.suggestKeywords(['CONSTANT', 'CURSOR', 'EXCEPTION', 'FUNCTION', 'PRAGMA', 'PROCEDURE', 'SUBTYPE', 'TYPE']);
     parser.suggestDatabases({ appendDot: true });
   }
 | PlSqlDeclarations AnyCursor
   {
     parser.suggestKeywords(['CONSTANT', 'CURSOR', 'EXCEPTION', 'FUNCTION', 'PRAGMA', 'PROCEDURE', 'SUBTYPE', 'TYPE']);
     parser.suggestDatabases({ appendDot: true });
   }
 ;

PlSqlDeclaration_EDIT
 : PlSqlStoredSubprogram_EDIT ';'
 | PlSqlStoredSubprogram_EDIT
 | PlSqlVariableDeclaration_EDIT ';'
 | PlSqlVariableDeclaration_EDIT
 | 'PRAGMA' 'CURSOR'
   {
     parser.suggestKeywords(['AUTONOMOUS_TRANSACTION', 'EXCEPTION_INIT', 'INLINE', 'RESTRICT_REFERENCES', 'SERIALLY_REUSABLE']);
   }
 ;

PlSqlVariableDeclaration_EDIT
 : RegularOrBacktickedIdentifier AnyCursor
   {
     parser.suggestKeywords(['NUMBER', 'VARCHAR2', 'VARCHAR2(100)', 'DATE', 'TIMESTAMP', 'BOOLEAN', 'CLOB', 'BLOB', 'PLS_INTEGER', 'BINARY_INTEGER', 'SYS_REFCURSOR', 'CONSTANT', 'EXCEPTION']);
   }
 | RegularOrBacktickedIdentifier 'CONSTANT' AnyCursor
   {
     parser.suggestKeywords(['NUMBER', 'VARCHAR2', 'VARCHAR2(100)', 'DATE', 'TIMESTAMP', 'BOOLEAN', 'CLOB', 'BLOB', 'PLS_INTEGER', 'BINARY_INTEGER']);
   }
 | RegularOrBacktickedIdentifier PERCENT_TYPE
 | RegularOrBacktickedIdentifier PERCENT_ROWTYPE
 ;

PlSqlImplementation_EDIT
 : PlSqlBlockBody_EDIT
 | PlSqlDeclarations PlSqlBlockBody_EDIT
 | PlSqlDeclarations_EDIT PlSqlBlockBody
 | PlSqlDeclarations_EDIT
 ;

PlSqlStoredSubprogram_EDIT
 : PlSqlProcedureHeading 'IS' PlSqlImplementation_EDIT
 | PlSqlProcedureHeading 'AS' PlSqlImplementation_EDIT
 | PlSqlFunctionHeading 'IS' PlSqlImplementation_EDIT
 | PlSqlFunctionHeading 'AS' PlSqlImplementation_EDIT
 | PlSqlProcedureHeading_EDIT
 | PlSqlFunctionHeading_EDIT
 ;

PlSqlProcedureHeading_EDIT
 : 'PROCEDURE' PlSqlQualifiedName '(' AnyCursor ')' PlSqlSubprogramOptions OptionalPlSqlImplementation
   {
     parser.valueExpressionSuggest();
   }
 | 'PROCEDURE' PlSqlQualifiedName '(' PlSqlParameterList ',' AnyCursor ')' PlSqlSubprogramOptions OptionalPlSqlImplementation
   {
     parser.valueExpressionSuggest();
   }
 | 'PROCEDURE' PlSqlQualifiedName '(' RegularOrBacktickedIdentifier OptionalPlSqlParameterMode AnyCursor ')' PlSqlSubprogramOptions OptionalPlSqlImplementation
   {
     parser.suggestKeywords(['BINARY_INTEGER', 'BLOB', 'BOOLEAN', 'CLOB', 'DATE', 'NUMBER', 'PLS_INTEGER', 'SYS_REFCURSOR', 'VARCHAR2']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'PROCEDURE' PlSqlQualifiedName '(' PlSqlParameterList_EDIT ')' PlSqlSubprogramOptions OptionalPlSqlImplementation
 ;

PlSqlFunctionHeading_EDIT
 : 'FUNCTION' PlSqlQualifiedName '(' AnyCursor ')' PlSqlSubprogramOptions OptionalPlSqlImplementation
   {
     parser.valueExpressionSuggest();
   }
 | 'FUNCTION' PlSqlQualifiedName '(' PlSqlParameterList ',' AnyCursor ')' PlSqlSubprogramOptions OptionalPlSqlImplementation
   {
     parser.valueExpressionSuggest();
   }
 | 'FUNCTION' PlSqlQualifiedName '(' RegularOrBacktickedIdentifier OptionalPlSqlParameterMode AnyCursor ')' PlSqlSubprogramOptions OptionalPlSqlImplementation
   {
     parser.suggestKeywords(['BINARY_INTEGER', 'BLOB', 'BOOLEAN', 'CLOB', 'DATE', 'NUMBER', 'PLS_INTEGER', 'SYS_REFCURSOR', 'VARCHAR2']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'FUNCTION' PlSqlQualifiedName '(' PlSqlParameterList_EDIT ')' PlSqlSubprogramOptions OptionalPlSqlImplementation
 | 'FUNCTION' PlSqlQualifiedName OptionalPlSqlParameterList 'RETURN' AnyCursor PlSqlSubprogramOptions OptionalPlSqlImplementation
   {
     parser.suggestKeywords(['BINARY_INTEGER', 'BLOB', 'BOOLEAN', 'CLOB', 'DATE', 'NUMBER', 'PLS_INTEGER', 'SYS_REFCURSOR', 'VARCHAR2']);
     parser.suggestDatabases({ appendDot: true });
   }
 ;

PlSqlParameterList_EDIT
 : AnyCursor
 | PlSqlParameterList ',' AnyCursor
 ;

PlSqlCreateStatement_EDIT
 : 'CREATE' OptionalOrReplace OptionalPlSqlEditionable PlSqlStoredSubprogram_EDIT
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'PROCEDURE' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'FUNCTION' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'PROCEDURE' SchemaQualifiedIdentifier_EDIT
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'FUNCTION' SchemaQualifiedIdentifier_EDIT
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'TRIGGER' 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'PACKAGE' 'CURSOR'
   {
     parser.suggestKeywords(['BODY']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'PACKAGE' OptionalPlSqlPackageBody 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'TYPE' 'CURSOR'
   {
     parser.suggestKeywords(['BODY']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'TYPE' OptionalPlSqlPackageBody 'CURSOR'
   {
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'TRIGGER' PlSqlQualifiedName PlSqlTriggerTiming PlSqlTriggerEventList 'ON' 'CURSOR' OptionalPlSqlTriggerOptions OptionalPlSqlWhenClause PlSqlBlock
   {
     parser.suggestTables();
     parser.suggestDatabases({ appendDot: true });
   }
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'TRIGGER' PlSqlQualifiedName PlSqlTriggerTiming PlSqlTriggerEventList 'ON' SchemaQualifiedTableIdentifier_EDIT OptionalPlSqlTriggerOptions OptionalPlSqlWhenClause PlSqlBlock
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'TRIGGER' PlSqlQualifiedName PlSqlTriggerTiming PlSqlTriggerEventList 'ON' SchemaQualifiedTableIdentifier OptionalPlSqlTriggerOptions OptionalPlSqlWhenClause PlSqlBlock_EDIT
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'PACKAGE' OptionalPlSqlPackageBody PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs PlSqlDeclarations_EDIT 'END' OptionalPlSqlEndLabel
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'PACKAGE' OptionalPlSqlPackageBody PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs PlSqlDeclarations_EDIT
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'PACKAGE' OptionalPlSqlPackageBody PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs OptionalPlSqlDeclarations 'END' AnyCursor
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'TYPE' 'BODY' PlSqlQualifiedName PlSqlIsOrAs PlSqlDeclarations_EDIT 'END' OptionalPlSqlEndLabel
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'TYPE' 'BODY' PlSqlQualifiedName PlSqlIsOrAs PlSqlDeclarations_EDIT
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable 'TYPE' 'BODY' PlSqlQualifiedName PlSqlIsOrAs OptionalPlSqlDeclarations 'END' AnyCursor
 | 'CREATE' OptionalOrReplace OptionalPlSqlEditionable PlSqlTypeSpecDeclaration_EDIT
 ;

PlSqlTypeSpecDeclaration_EDIT
 : 'TYPE' OptionalPlSqlPackageBody SchemaQualifiedIdentifier_EDIT
 | 'TYPE' PlSqlQualifiedName 'CURSOR'
   {
     parser.suggestKeywords(['AS', 'AUTHID', 'IS']);
   }
 | 'TYPE' PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs AnyCursor PlSqlTypeSpecBody
   {
     parser.suggestKeywords(['OBJECT', 'TABLE', 'VARRAY']);
   }
 | 'TYPE' PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs 'OBJECT' '(' AnyCursor ')'
   {
     parser.suggestKeywords(['MEMBER', 'STATIC']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'TYPE' PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs 'OBJECT' '(' AnyCursor PlSqlTypeSpecMemberList ')'
   {
     parser.suggestKeywords(['MEMBER', 'STATIC']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'TYPE' PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs 'OBJECT' '(' PlSqlTypeSpecMemberList ',' AnyCursor PlSqlTypeSpecMemberList ')'
   {
     parser.suggestKeywords(['MEMBER', 'STATIC']);
     parser.suggestDatabases({ appendDot: true });
   }
 | 'TYPE' PlSqlQualifiedName OptionalPlSqlAuthidClause PlSqlIsOrAs '(' AnyCursor PlSqlTypeSpecMemberList ')'
   {
     parser.suggestKeywords(['MEMBER', 'STATIC']);
     parser.suggestDatabases({ appendDot: true });
   }
 ;

PlSqlIfStatement_EDIT
 : 'IF' ValueExpression 'THEN' PlSqlStatements_EDIT OptionalPlSqlElsifParts OptionalPlSqlElsePart 'END' 'IF' ';'
 | 'IF' ValueExpression 'THEN' PlSqlStatements PlSqlElsifParts_EDIT OptionalPlSqlElsePart 'END' 'IF' ';'
 | 'IF' ValueExpression 'THEN' PlSqlStatements OptionalPlSqlElsifParts PlSqlElsePart_EDIT 'END' 'IF' ';'
 | 'IF' ValueExpression_EDIT 'THEN' PlSqlStatements 'END' 'IF' ';'
 ;

PlSqlElsifParts_EDIT
 : PlSqlElsifPart_EDIT
 | PlSqlElsifParts PlSqlElsifPart_EDIT
 | PlSqlElsifParts_EDIT PlSqlElsifPart
 ;

PlSqlElsifPart_EDIT
 : 'ELSIF' ValueExpression 'THEN' PlSqlStatements_EDIT
 | 'ELSIF' ValueExpression_EDIT 'THEN' PlSqlStatements
 | 'ELSIF' 'CURSOR' 'THEN' PlSqlStatements
   {
     parser.valueExpressionSuggest();
   }
 | 'ELSIF' ValueExpression 'CURSOR' 'THEN' PlSqlStatements
   {
     parser.suggestKeywords(['THEN']);
   }
 ;

PlSqlElsePart_EDIT
 : 'ELSE' PlSqlStatements_EDIT
 ;

OptionalPlSqlExceptionHandler_EDIT
 : 'EXCEPTION' PlSqlExceptionHandlerList_EDIT
 | 'EXCEPTION' 'CURSOR'
   {
     parser.suggestKeywords(['WHEN']);
   }
 ;

PlSqlExceptionHandlerList_EDIT
 : PlSqlExceptionHandler_EDIT
 | PlSqlExceptionHandlerList PlSqlExceptionHandler_EDIT
 ;

PlSqlExceptionHandler_EDIT
 : 'WHEN' PlSqlExceptionConditionList 'THEN' PlSqlStatements_EDIT
 | 'WHEN' PlSqlExceptionConditionList 'CURSOR'
   {
     parser.suggestKeywords(['OR', 'THEN']);
   }
 | 'WHEN' PlSqlExceptionConditionList_EDIT 'THEN' PlSqlStatements
 ;

PlSqlExceptionConditionList_EDIT
 : AnyCursor
   {
     parser.suggestKeywords(['OTHERS']);
     parser.suggestDatabases({ appendDot: true });
   }
 | PlSqlExceptionConditionList 'OR' AnyCursor
   {
     parser.suggestKeywords(['OTHERS']);
     parser.suggestDatabases({ appendDot: true });
   }
 ;

PlSqlCaseStatement_EDIT
 : 'CASE' PlSqlCaseWhenPartList_EDIT OptionalPlSqlElsePart 'END' 'CASE' ';'
 | 'CASE' PlSqlCaseWhenPartList OptionalPlSqlElsePart_EDIT 'END' 'CASE' ';'
 | 'CASE' ValueExpression PlSqlCaseWhenPartList_EDIT OptionalPlSqlElsePart 'END' 'CASE' ';'
 | 'CASE' ValueExpression PlSqlCaseWhenPartList OptionalPlSqlElsePart_EDIT 'END' 'CASE' ';'
 | 'CASE' ValueExpression_EDIT PlSqlCaseWhenPartList OptionalPlSqlElsePart 'END' 'CASE' ';'
 ;

PlSqlCaseWhenPartList_EDIT
 : PlSqlCaseWhenPart_EDIT
 | PlSqlCaseWhenPartList PlSqlCaseWhenPart_EDIT
 | PlSqlCaseWhenPartList_EDIT PlSqlCaseWhenPart
 ;

PlSqlCaseWhenPart_EDIT
 : 'WHEN' ValueExpression 'THEN' PlSqlStatements_EDIT
 | 'WHEN' ValueExpression_EDIT 'THEN' PlSqlStatements
 ;

OptionalPlSqlElsePart_EDIT
 : 'ELSE' PlSqlStatements_EDIT
 | 'ELSE' PlSqlStatements AnyCursor
 ;

PlSqlLoopStatement_EDIT
 : 'LOOP' PlSqlStatements_EDIT 'END' 'LOOP' OptionalPlSqlEndLabel ';'
 | 'LOOP' PlSqlStatements_EDIT
 ;

PlSqlWhileStatement_EDIT
 : 'WHILE' ValueExpression 'LOOP' PlSqlStatements_EDIT 'END' 'LOOP' OptionalPlSqlEndLabel ';'
 | 'WHILE' ValueExpression 'LOOP' PlSqlStatements_EDIT
 ;

PlSqlForStatement_EDIT
 : 'FOR' RegularOrBacktickedIdentifier 'IN' OptionalPlSqlReverse PlSqlForRange 'LOOP' PlSqlStatements_EDIT 'END' 'LOOP' OptionalPlSqlEndLabel ';'
 | 'FOR' RegularOrBacktickedIdentifier 'IN' OptionalPlSqlReverse PlSqlForRange 'LOOP' PlSqlStatements_EDIT
 ;

PlSqlForallStatement_EDIT
 : 'FORALL' RegularOrBacktickedIdentifier 'IN' PlSqlForallBounds PlSqlEmbeddedSql_EDIT ';'
 ;

PlSqlReturnStatement_EDIT
 : 'RETURN' ValueExpression_EDIT ';'
 ;

PlSqlRaiseStatement_EDIT
 : 'RAISE' AnyCursor ';'
 ;

PlSqlOpenStatement_EDIT
 : 'OPEN' PlSqlReference_EDIT ';'
 | 'OPEN' PlSqlReference_EDIT 'FOR' QuerySpecification ';'
 | 'OPEN' PlSqlReference 'FOR' QuerySpecification_EDIT ';'
 ;

PlSqlFetchStatement_EDIT
 : 'FETCH' PlSqlReference_EDIT 'INTO' PlSqlIntoTargetList ';'
 | 'FETCH' PlSqlReference 'INTO' AnyCursor ';'
 ;

PlSqlCloseStatement_EDIT
 : 'CLOSE' PlSqlReference_EDIT ';'
 ;

PlSqlExecuteImmediateStatement_EDIT
 : 'EXECUTE' 'IMMEDIATE' AnyCursor ';'
 ;

PlSqlPipeRowStatement_EDIT
 : 'PIPE' 'ROW' '(' ValueExpression_EDIT ')' ';'
 ;
