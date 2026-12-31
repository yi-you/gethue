ace.define("ace/mode/oracle_highlight_rules",["require","exports","module","ace/lib/oop","ace/mode/text_highlight_rules"], function (require, exports, module) {
    "use strict";

    var oop = require("../lib/oop");
    var TextHighlightRules = require("./text_highlight_rules").TextHighlightRules;

    var OracleHighlightRules = function () {

      // Oracle 19c SQL keywords (reserved words and non-reserved keywords) plus the
      // PL/SQL keywords used in blocks, program units, object types and triggers.
      var keywords =
        "ACCESS|ADD|ALL|ALTER|AND|ANY|AS|ASC|AUDIT|AUTHID|AUTONOMOUS_TRANSACTION|" +
        "BEFORE|BEGIN|BETWEEN|BEQUEATH|BODY|BULK|BY|" +
        "CACHE|CALL|CASCADE|CASE|CHECK|CLUSTER|CLOSE|COLLATE|COLLECT|COLUMN|COMMENT|COMMIT|" +
        "COMPOUND|COMPRESS|CONNECT|CONSTANT|CONSTRAINT|CONSTRUCTOR|CONTINUE|COVERAGE|CREATE|" +
        "CROSS|CUBE|CURRENT|CURRENT_DATE|CURRENT_TIMESTAMP|CURRENT_USER|CURSOR|CYCLE|" +
        "DATABASE|DAY|DECLARE|DEFAULT|DEFERRABLE|DEFERRED|DEFINER|DELETE|DELETING|DEPRECATE|" +
        "DESC|DESCRIBE|DETERMINISTIC|DISABLE|DISTINCT|DML|DROP|DUAL|" +
        "EACH|EDITIONABLE|ELSE|ELSIF|EMPTY|ENABLE|END|EXCEPTION|EXCEPTION_INIT|EXCLUSIVE|" +
        "EXECUTE|EXISTS|EXIT|EXPLAIN|EXTENDED|" +
        "FETCH|FILE|FINAL|FIRST|FLASHBACK|FOLLOWING|FOLLOWS|FOR|FORALL|FORCE|FOREIGN|FROM|" +
        "FULL|FUNCTION|" +
        "GENERATED|GLOBAL|GOTO|GRANT|GROUP|" +
        "HASH|HAVING|HOUR|" +
        "IDENTIFIED|IDENTITY|IF|IMMEDIATE|IN|INCREMENT|INDEX|INDICES|INLINE|INNER|INSERT|" +
        "INSERTING|INSTANTIABLE|INSTEAD|INTERFACE|INTERSECT|INTO|INVOKER|IS|ISOLATION|" +
        "JAVA|JOIN|" +
        "KEEP|KEY|" +
        "LANGUAGE|LAST|LEFT|LEVEL|LIKE|LIST|LOCAL|LOCALTIMESTAMP|LOCK|LOCKED|LOGGING|LOOP|" +
        "MATERIALIZED|MAXEXTENTS|MAXVALUE|MEMBER|MERGE|METADATA|MINUS|MINVALUE|MINUTE|MLSLABEL|" +
        "MODE|MODIFY|MONTH|MULTISET|" +
        "NATURAL|NESTED|NEW|NEXT|NOAUDIT|NOCACHE|NOCOMPRESS|NOCOPY|NOCYCLE|NOLOGGING|" +
        "NOMAXVALUE|NOMINVALUE|NONEDITIONABLE|NOORDER|NOT|NOWAIT|NULLS|" +
        "OBJECT|OF|OFFLINE|OFFSET|OLD|ON|ONLINE|ONLY|OPEN|OPTION|OR|ORDER|OUT|OUTER|OVER|" +
        "OVERRIDING|" +
        "PACKAGE|PARALLEL_ENABLE|PARENT|PARTITION|PCTFREE|PERCENT|PIPE|PIPELINED|PIVOT|PLAN|" +
        "PRAGMA|PRECEDING|PRECEDES|PRECISION|PRIMARY|PRIOR|PRIVILEGES|PROCEDURE|PUBLIC|PURGE|" +
        "RAISE|RANGE|READ|REBUILD|RECORD|RECYCLEBIN|REFERENCING|REFERENCES|RENAME|REPLACE|" +
        "RESOURCE|RESULT_CACHE|RESTRICT_REFERENCES|RETURN|RETURNING|REVERSE|REVOKE|" +
        "ROLE|ROLLBACK|ROLLUP|ROW|ROWNUM|ROWS|" +
        "SAVEPOINT|SECOND|SELECT|SEQUENCE|SERIALLY_REUSABLE|SESSION|SET|SHARE|SHARING|SIBLINGS|SIZE|" +
        "SKIP|START|STATEMENT|STATIC|STATISTICS|STORAGE|SUBMULTISET|SUBPARTITION|SUBTYPE|" +
        "SUCCESSFUL|SYNONYM|SYSDATE|SYSTIMESTAMP|SYSTEM|" +
        "TABLE|TABLESPACE|TEMPLATE|TEMP|TEMPORARY|THEN|TIES|TO|TRANSACTION|TRIGGER|TRUNCATE|" +
        "TYPE|" +
        "UDF|UNBOUNDED|UNDER|UNION|UNIQUE|UNLOCK|UNPIVOT|UPDATE|UPDATING|USE|USER|USING|" +
        "VALIDATE|VALUES|VARRAY|VIEW|" +
        "WAIT|WHEN|WHENEVER|WHERE|WHILE|WINDOW|WITH|WITHIN|WORK|WRITE|" +
        "YEAR|ZONE";

      var builtinConstants = "FALSE|NULL|TRUE";

      // Oracle 19c SQL built-in functions (single row, aggregate and analytic).
      var builtinFunctions =
        "NVL|NVL2|DECODE|COALESCE|NULLIF|LNNVL|NANVL|GREATEST|LEAST|" +
        "ABS|ACOS|ASIN|ATAN|ATAN2|BITAND|CEIL|COS|COSH|EXP|FLOOR|LN|LOG|MOD|POWER|REMAINDER|" +
        "ROUND|SIGN|SIN|SINH|SQRT|TAN|TANH|TRUNC|WIDTH_BUCKET|" +
        "SUBSTR|SUBSTRB|INSTR|INSTRB|LENGTH|LENGTHB|LENGTHC|LENGTH2|LENGTH4|LPAD|RPAD|LTRIM|" +
        "RTRIM|TRIM|UPPER|LOWER|INITCAP|CONCAT|TRANSLATE|REPLACE|ASCII|CHR|NCHR|SOUNDEX|" +
        "NLS_INITCAP|NLS_LOWER|NLS_UPPER|NLSSORT|NLS_CHARSET_DECL_LEN|NLS_CHARSET_ID|" +
        "NLS_CHARSET_NAME|COLLATION|NLS_COLLATION_ID|NLS_COLLATION_NAME|" +
        "REGEXP_LIKE|REGEXP_REPLACE|REGEXP_SUBSTR|REGEXP_INSTR|REGEXP_COUNT|" +
        "ADD_MONTHS|MONTHS_BETWEEN|NEXT_DAY|LAST_DAY|NEW_TIME|EXTRACT|NUMTODSINTERVAL|" +
        "NUMTOYMINTERVAL|FROM_TZ|SYS_EXTRACT_UTC|TZ_OFFSET|DBTIMEZONE|SESSIONTIMEZONE|" +
        "TO_CHAR|TO_DATE|TO_NUMBER|TO_TIMESTAMP|TO_TIMESTAMP_TZ|TO_DSINTERVAL|TO_YMINTERVAL|" +
        "TO_CLOB|TO_NCLOB|TO_LOB|TO_BLOB|TO_BINARY_DOUBLE|TO_BINARY_FLOAT|TO_NCHAR|" +
        "TO_MULTI_BYTE|TO_SINGLE_BYTE|CAST|CONVERT|TREAT|VALIDATE_CONVERSION|ASCIISTR|" +
        "UNISTR|COMPOSE|DECOMPOSE|HEXTORAW|RAWTOHEX|RAWTONHEX|ROWIDTOCHAR|ROWIDTONCHAR|" +
        "CHARTOROWID|BIN_TO_NUM|SCN_TO_TIMESTAMP|TIMESTAMP_TO_SCN|BFILENAME|EMPTY_BLOB|" +
        "EMPTY_CLOB|CARDINALITY|POWERMULTISET|POWERMULTISET_BY_CARDINALITY|" +
        "COUNT|SUM|AVG|MIN|MAX|MEDIAN|LISTAGG|STDDEV|STDDEV_POP|STDDEV_SAMP|VARIANCE|" +
        "VAR_POP|VAR_SAMP|GROUPING|GROUPING_ID|GROUP_ID|CORR|CORR_S|CORR_K|COVAR_POP|" +
        "COVAR_SAMP|STATS_MODE|STATS_BINOMIAL_TEST|STATS_CROSSTAB|STATS_F_TEST|STATS_KS_TEST|" +
        "STATS_MW_TEST|STATS_ONE_WAY_ANOVA|STATS_T_TEST_ONE|STATS_T_TEST_PAIRED|" +
        "STATS_T_TEST_INDEP|STATS_T_TEST_INDEPU|STATS_WSR_TEST|REGR_SLOPE|REGR_INTERCEPT|" +
        "REGR_COUNT|REGR_R2|REGR_AVGX|REGR_AVGY|REGR_SXX|REGR_SYY|REGR_SXY|" +
        "APPROX_COUNT_DISTINCT|APPROX_PERCENTILE|APPROX_RANK|APPROX_SUM|" +
        "PERCENTILE_CONT|PERCENTILE_DISC|PERCENT_RANK|CUME_DIST|" +
        "ROW_NUMBER|RANK|DENSE_RANK|LAG|LEAD|FIRST_VALUE|LAST_VALUE|NTH_VALUE|NTILE|" +
        "RATIO_TO_REPORT|SYS_CONNECT_BY_PATH|CONNECT_BY_ROOT|CONNECT_BY_ISLEAF|" +
        "CONNECT_BY_ISCYCLE|" +
        "SYS_CONTEXT|SYS_GUID|SYS_TYPEID|UID|USERENV|ORA_HASH|STANDARD_HASH|DUMP|VSIZE|" +
        "ORA_INVOKING_USER|ORA_INVOKING_USERID|CON_NAME_TO_ID|CON_UID_TO_ID|CON_GUID_TO_ID|" +
        "CON_DBID_TO_ID|RAISE_APPLICATION_ERROR|" +
        "JSON_VALUE|JSON_QUERY|JSON_EXISTS|JSON_TABLE|JSON_ARRAY|JSON_ARRAYAGG|" +
        "JSON_OBJECT|JSON_OBJECTAGG|JSON_SERIALIZE|JSON_MERGEPATCH|JSON_DATAGUIDE|" +
        "XMLQUERY|XMLTABLE|XMLCAST|XMLAGG|XMLELEMENT|XMLFOREST|XMLPARSE|XMLSERIALIZE|" +
        "XMLCOLATTVAL|XMLCDATA|XMLCOMMENT|XMLCONCAT|XMLDIFF|XMLEXISTS|XMLISVALID|XMLPATCH|" +
        "XMLPI|XMLROOT|XMLSEQUENCE|XMLTRANSFORM|EXTRACTVALUE|EXISTSNODE|UPDATEXML|" +
        "APPENDCHILDXML|DELETEXML|INSERTCHILDXML|INSERTXMLBEFORE|DEPTH|PATH|SYS_XMLAGG|" +
        "SYS_XMLGEN|SYS_DBURIGEN|" +
        "CLUSTER_ID|CLUSTER_PROBABILITY|CLUSTER_SET|CLUSTER_DETAILS|CLUSTER_DISTANCE|" +
        "FEATURE_ID|FEATURE_SET|FEATURE_VALUE|FEATURE_COMPARE|FEATURE_DETAILS|PREDICTION|" +
        "PREDICTION_BOUNDS|PREDICTION_COST|PREDICTION_DETAILS|PREDICTION_PROBABILITY|" +
        "PREDICTION_SET|PRESENTNNV|PRESENTV|PREVIOUS|CV|ITERATION_NUMBER|" +
        "ORA_DST_AFFECTED|ORA_DST_CONVERT|ORA_DST_ERROR|DATAOBJ_TO_PARTITION";

      var dataTypes =
        "VARCHAR2|NVARCHAR2|VARCHAR|NVARCHAR|CHAR|NCHAR|CHARACTER|VARYING|NATIONAL|" +
        "NUMBER|NUMERIC|DECIMAL|DEC|INTEGER|INT|SMALLINT|FLOAT|REAL|DOUBLE|PRECISION|" +
        "DATE|TIMESTAMP|TIMESTAMPTZ|INTERVAL|TIME|ZONE|YEAR|MONTH|DAY|HOUR|MINUTE|SECOND|" +
        "CLOB|NCLOB|BLOB|RAW|LONG|ROWID|UROWID|BFILE|XMLTYPE|JSON|JSON_OBJECT_T|JSON_ARRAY_T|" +
        "BINARY_FLOAT|BINARY_DOUBLE|BINARY_INTEGER|PLS_INTEGER|SIMPLE_INTEGER|SIMPLE_FLOAT|" +
        "SIMPLE_DOUBLE|NATURAL|NATURALN|POSITIVE|POSITIVEN|SIGNTYPE|BOOLEAN|SYS_REFCURSOR|" +
        "REFCURSOR|ANYDATA|ANYTYPE|ANYDATASET|DSINTERVAL_UNCONSTRAINED|" +
        "YMINTERVAL_UNCONSTRAINED|URITYPE|HTTPURITYPE|DBURITYPE|SDO_GEOMETRY|" +
        "SDO_TOPO_GEOMETRY";

      // Exceptions predefined in package SYS.STANDARD.
      var builtinExceptions =
        "NO_DATA_FOUND|TOO_MANY_ROWS|ZERO_DIVIDE|DUP_VAL_ON_INDEX|VALUE_ERROR|OTHERS|" +
        "ACCESS_INTO_NULL|CASE_NOT_FOUND|COLLECTION_IS_NULL|CURSOR_ALREADY_OPEN|" +
        "INVALID_CURSOR|INVALID_NUMBER|LOGIN_DENIED|NOT_LOGGED_ON|NO_DATA_NEEDED|" +
        "PROGRAM_ERROR|ROWTYPE_MISMATCH|SELF_IS_NULL|STORAGE_ERROR|SUBSCRIPT_BEYOND_COUNT|" +
        "SUBSCRIPT_OUTSIDE_LIMIT|SYS_INVALID_ROWID|TIMEOUT_ON_RESOURCE|" +
        "TRANSACTION_BACKED_OUT|WRITE_BEYOND_BUFFER";

      // Supplied PL/SQL packages and their most commonly used subprograms / constants.
      // "PACKAGE.MEMBER" is highlighted as support.class + punctuation + support.function.
      var builtinPackages = {
        DBMS_OUTPUT: "PUT|PUT_LINE|NEW_LINE|GET_LINE|GET_LINES|ENABLE|DISABLE",
        DBMS_SQL:
          "OPEN_CURSOR|PARSE|EXECUTE|EXECUTE_AND_FETCH|FETCH_ROWS|CLOSE_CURSOR|DEFINE_COLUMN|" +
          "DEFINE_COLUMN_CHAR|DEFINE_COLUMN_NUMBER|DEFINE_COLUMN_DATE|DEFINE_COLUMN_RAW|" +
          "DEFINE_ARRAY|BIND_VARIABLE|BIND_VARIABLE_CHAR|BIND_VARIABLE_NUMBER|BIND_VARIABLE_DATE|" +
          "BIND_VARIABLE_RAW|BIND_VARIABLE_ROWID|BIND_VARIABLE_BLOB|BIND_VARIABLE_CLOB|BIND_VARIABLE_BFILE|" +
          "BIND_ARRAY|COLUMN_VALUE|VARIABLE_VALUE|DESCRIBE_COLUMNS|DESCRIBE_COLUMNS2|DESCRIBE_COLUMNS3|" +
          "IS_OPEN|TO_REFCURSOR|TO_CURSOR_NUMBER|LAST_ERROR_POSITION|LAST_ROW_COUNT|LAST_ROW_ID|" +
          "LAST_SQL_ID|LAST_SQL_FUNCTION_CODE|RETURN_RESULT|GET_NEXT_RESULT",
        DBMS_LOB:
          "GETLENGTH|GETCHUNKSIZE|READ|WRITE|WRITEAPPEND|APPEND|COPY|ERASE|TRIM|COMPARE|SUBSTR|" +
          "INSTR|LOADFROMFILE|LOADBLOBFROMFILE|LOADCLOBFROMFILE|CONVERTTOBLOB|CONVERTTOCLOB|" +
          "GETCONTENTTYPE|SETCONTENTTYPE|GETOPTIONS|SETOPTIONS|ISOPEN|FILECLOSE|FILECLOSEALL|" +
          "FILEEXISTS|FILEGETNAME|FILEISOPEN|CREATETEMPORARY|ISTEMPORARY|FREETEMPORARY|OPEN|CLOSE",
        DBMS_ASSERT:
          "SIMPLE_SQL_NAME|QUALIFIED_SQL_NAME|SCHEMA_NAME|OBJECT_NAME|SQL_OBJECT_NAME|" +
          "ENQUOTE_NAME|ENQUOTE_LITERAL|NOOP",
        DBMS_RANDOM: "VALUE|NORMAL|STRING|RANDOM|SEED|INITIALIZE|TERMINATE",
        DBMS_METADATA:
          "OPEN|CLOSE|SET_FILTER|ADD_TRANSFORM|SET_REMAP_PARAM|SET_PARSE_ITEM|" +
          "SET_TRANSFORM_PARAM|GET_DDL|GET_XML|GET_SXML|GET_QUERY|FETCH_XML|FETCH_DDL|" +
          "FETCH_CLOB|SET_COUNT",
        DBMS_SCHEDULER:
          "CREATE_JOB|CREATE_JOBS|DROP_JOB|COPY_JOB|RUN_JOB|STOP_JOB|ENABLE|DISABLE|" +
          "SET_ATTRIBUTE|GET_ATTRIBUTE|SET_JOB_ARGUMENT_VALUE|RESET_JOB_ARGUMENT_VALUE|" +
          "SET_JOB_ANYDATA_VALUE|CREATE_PROGRAM|DROP_PROGRAM|CREATE_SCHEDULE|DROP_SCHEDULE|" +
          "CREATE_JOB_CLASS|DROP_JOB_CLASS|CREATE_WINDOW|DROP_WINDOW|CREATE_CHAIN|DROP_CHAIN|" +
          "DEFINE_CHAIN_STEP|DEFINE_RULE|RUN_CHAIN|GENERATE_JOB_NAME|EVALUATE_CALENDAR_STRING|" +
          "EVALUATE_REPEAT_INTERVAL|PURGE_LOG|ADD_JOB_EMAIL_NOTIFICATION",
        DBMS_UTILITY:
          "FORMAT_ERROR_BACKTRACE|FORMAT_ERROR_STACK|FORMAT_CALL_STACK|COMMA_TO_TABLE|" +
          "TABLE_TO_COMMA|NAME_RESOLVE|EXEC_DDL_STATEMENT|GET_HASH_VALUE|GET_PARAMETER_VALUE|" +
          "ANALYZE_SCHEMA|DB_VERSION|PORT_STRING|CURRENT_INSTANCE|ACTIVE_INSTANCES|" +
          "GET_CPU_TIME|GET_TIME|GET_ENDIAN_FORMAT|CANONICALIZE",
        DBMS_APPLICATION_INFO: "SET_MODULE|READ_MODULE|SET_ACTION|READ_ACTION|SET_CLIENT_INFO|" +
          "READ_CLIENT_INFO|SET_SESSION_LONGOPS",
        DBMS_STATS:
          "GATHER_TABLE_STATS|GATHER_SCHEMA_STATS|GATHER_DATABASE_STATS|GATHER_INDEX_STATS|" +
          "GATHER_SYSTEM_STATS|DELETE_TABLE_STATS|DELETE_SCHEMA_STATS|LOCK_TABLE_STATS|" +
          "UNLOCK_TABLE_STATS|SET_TABLE_STATS|SET_SCHEMA_STATS|SET_DATABASE_STATS|" +
          "CREATE_STAT_TABLE|DROP_STAT_TABLE|FLUSH_DATABASE_MONITORING_INFO|SET_DATABASE_PREFS|" +
          "SET_TABLE_PREFS|SET_SCHEMA_PREFS|SET_GLOBAL_PREFS|GET_PREFS|PURGE_STATS",
        DBMS_XPLAN: "DISPLAY|DISPLAY_CURSOR|DISPLAY_PLAN|DISPLAY_AWR|DISPLAY_SQL_PLAN_BASELINE|" +
          "DISPLAY_SQLSET|PREPARE_STATEMENTS",
        DBMS_SESSION: "SET_SQL_TRACE|SET_ROLE|SET_NLS|SET_IDENTIFIER|CLEAR_IDENTIFIER|" +
          "UNIQUE_SESSION_ID|IS_ROLE_ENABLED|IS_SESSION_ALIVE|SET_CONTEXT|LIST_CONTEXT|" +
          "SWITCH_CURRENT_CONSUMER_GROUP|FREE_UNUSED_USER_MEMORY|RESET_PACKAGE",
        DBMS_TRANSACTION: "COMMIT|ROLLBACK|READ_ONLY|READ_WRITE|ADVISE_COMMIT|ADVISE_ROLLBACK|" +
          "ADVISE_NOTHING|USE_ROLLBACK_SEGMENT|LOCAL_TRANSACTION_ID|STEP_ID",
        DBMS_DESCRIBE: "DESCRIBE_PROCEDURE",
        DBMS_MVIEW: "REFRESH|REFRESH_ALL_MVIEWS",
        DBMS_ADVISOR: "CREATE_TASK|DELETE_TASK|EXECUTE_TASK|QUICK_TUNE|CREATE_FILE|" +
          "GET_TASK_SCRIPT|CANCEL_TASK|INTERRUPT_TASK|RESUME_TASK|SET_TASK_PARAMETER|" +
          "UPDATE_TASK_ATTRIBUTES|RESET_TASK",
        DBMS_PARALLEL_EXECUTE:
          "CREATE_TASK|DROP_TASK|RUN_TASK|SET_TASK_STATUS|GET_TASK_STATUS|" +
          "GENERATE_TASK_CHUNKS_BY_SQL|GENERATE_TASK_CHUNKS_BY_ROWID|" +
          "GENERATE_TASK_CHUNKS_BY_NUMBER_COL|GENERATE_TASK_CHUNKS_BY_USER_SQL",
        DBMS_CREDENTIAL: "CREATE_CREDENTIAL|DROP_CREDENTIAL|ALTER_CREDENTIAL",
        DBMS_WORKLOAD_REPOSITORY:
          "CREATE_SNAPSHOT|DROP_SNAPSHOT|MODIFY_SNAPSHOT_SETTINGS|CREATE_BASELINE|" +
          "CREATE_BASELINE_TEMPLATE|DROP_BASELINE_TEMPLATE|MODIFY_BASELINE_WINDOW_SIZE",
        DBMS_MONITOR: "SESSION_TRACE_ENABLE|SESSION_TRACE_DISABLE|CLIENT_ID_TRACE_ENABLE|" +
          "CLIENT_ID_TRACE_DISABLE|DATABASE_TRACE_ENABLE|DATABASE_TRACE_DISABLE|" +
          "SERV_MOD_ACT_TRACE_ENABLE|SERV_MOD_ACT_TRACE_DISABLE",
        DBMS_PROFILER: "START_PROFILER|STOP_PROFILER|FLUSH_DATA|PAUSE_PROFILER|RESUME_PROFILER|" +
          "INTERNAL_VERSION_CHECK|GET_VERSION|GET_STATUS",
        DBMS_HPROF: "START_PROFILING|STOP_PROFILING|ANALYZE|ROLLBACK_RUN",
        DBMS_SQLDIAG:
          "CREATE_DIAGNOSIS_TASK|CREATE_SQL_PATCH|DROP_SQL_PATCH|SET_DIAGNOSIS_TASK_PARAMETER|" +
          "EXECUTE_DIAGNOSIS_TASK|REPORT_DIAGNOSIS_TASK|GET_FIX_CONTROL|DUMP_TRACE",
        DBMS_SQLPA: "CREATE_ANALYSIS_TASK|EXECUTE_ANALYSIS_TASK|REPORT_ANALYSIS_TASK|" +
          "CANCEL_ANALYSIS_TASK|INTERRUPT_ANALYSIS_TASK|RESUME_ANALYSIS_TASK|" +
          "SET_ANALYSIS_TASK_PARAMETER|DROP_ANALYSIS_TASK",
        DBMS_SPM: "LOAD_PLANS_FROM_CURSOR_CACHE|LOAD_PLANS_FROM_SQLSET|LOAD_PLANS_FROM_AWR|" +
          "DROP_SQL_PLAN_BASELINE|ALTER_SQL_PLAN_BASELINE|CONFIGURE|PACK_STGTAB_BASELINE|" +
          "UNPACK_STGTAB_BASELINE|MIGRATE_STORED_OUTLINE",
        DBMS_RESULT_CACHE: "MEMORY_REPORT|FLUSH|INVALIDATE|INVALIDATE_OBJECT|BYPASS|STATUS|" +
          "RESTORE|EXPORT|GET",
        DBMS_CLOUD: "GET_OBJECT|PUT_OBJECT|DELETE_OBJECT|LIST_FILES|CREATE_CREDENTIAL|" +
          "DROP_CREDENTIAL|COPY_DATA|VALIDATE_CREDENTIAL|GET_OBJECT_METADATA|SEND_REQUEST|" +
          "CREATE_EXTERNAL_TABLE",
        DBMS_CRYPTO: "ENCRYPT|DECRYPT|HASH|MAC|RANDOMBYTES|RANDOMINTEGER|AES128_ENCRYPT|" +
          "AES128_DECRYPT|AES256_ENCRYPT|AES256_DECRYPT|DES_ENCRYPT|DES_DECRYPT|" +
          "3DES_2KEY_ENCRYPT|3DES_2KEY_DECRYPT|HASH_MD5|HASH_SHA1|HASH_SH256|HASH_SH384|" +
          "HASH_SH512",
        DBMS_XMLGEN: "GETXML|GETXMLTYPE|NEWCONTEXT|NEWCONTEXTFROMHIERARCHY|CLOSECONTEXT|" +
          "RESTARTQUERY",
        DBMS_XDB: "GETHTTPPORTNUMBER|SETHTTPPORTNUMBER|GETFTPPORTNUMBER|SETFTPPORTNUMBER|" +
          "CREATERESOURCE|DELETERESOURCE|LOCKRESOURCE|UNLOCKRESOURCE|GETLOCKSESSION|" +
          "DELETEUSERRESOURCE",
        DBMS_JOB: "SUBMIT|REMOVE|CHANGE|WHAT|NEXT_DATE|INTERVAL|BROKEN|RUN|INSTANCE|USER_EXPORT",
        DBMS_DEBUG:
          "ATTACH|DETACH|SYNCHRONIZE|SHOW_FRAMES|SHOW_SOURCE|GET_VALUE|SET_VALUE|" +
          "SET_BREAKPOINT|DELETE_BREAKPOINT|ENABLE_BREAKPOINTS|DISABLE_BREAKPOINTS|" +
          "GET_TIMEOUT_BEHAVIOUR|SET_TIMEOUT_BEHAVIOUR|SELF_CHECK",
        DBMS_AQ: "ENQUEUE|DEQUEUE|LISTEN|REGISTER|UNREGISTER|BIND|POST",
        DBMS_AQADM: "CREATE_QUEUE_TABLE|DROP_QUEUE_TABLE|CREATE_QUEUE|DROP_QUEUE|ALTER_QUEUE|" +
          "START_QUEUE|STOP_QUEUE|ADD_SUBSCRIBER|REMOVE_SUBSCRIBER|ALTER_SUBSCRIBER|" +
          "ALTER_PROPAGATION_SCHEDULE|SCHEDULE_PROPAGATION|ENABLE_PROPAGATION_SCHEDULE|" +
          "DISABLE_PROPAGATION_SCHEDULE|UNSCHEDULE_PROPAGATION|GRANT_QUEUE_PRIVILEGE|" +
          "REVOKE_QUEUE_PRIVILEGE|GRANT_TYPE_ACCESS|REVOKE_TYPE_ACCESS|VERIFY_QUEUE_TYPES",
        DBMS_RLS: "ADD_POLICY|DROP_POLICY|ENABLE_POLICY|DISABLE_POLICY|REFRESH_POLICY|" +
          "ADD_POLICY_CONTEXT|DROP_POLICY_CONTEXT|ENABLE_GROUPED_POLICY|DISABLE_GROUPED_POLICY",
        DBMS_ALERT: "REGISTER|REMOVE|REMOVEALL|SET_DEFAULTS|SIGNAL|WAITANY|WAITONE|" +
          "DEFERRED_WAITANY",
        DBMS_LOCK: "ALLOCATE_UNIQUE|REQUEST|CONVERT|RELEASE|RELEASE_ALL|SLEEP|CONNECTED",
        DBMS_PIPE:
          "CREATE_PIPE|DROP_PIPE|PACK_MESSAGE|UNPACK_MESSAGE|SEND_MESSAGE|RECEIVE_MESSAGE|" +
          "NEXT_ITEM_TYPE|PURGE|RESET_BUFFER|PACK_MESSAGE_RAW|PACK_MESSAGE_ROWID|" +
          "PACK_MESSAGE_NUMBER|PACK_MESSAGE_VARCHAR2|PACK_MESSAGE_DATE|PACK_MESSAGE_OBJECT|" +
          "UNPACK_MESSAGE_RAW|UNPACK_MESSAGE_ROWID|UNPACK_MESSAGE_NUMBER|" +
          "UNPACK_MESSAGE_VARCHAR2|UNPACK_MESSAGE_DATE|UNPACK_MESSAGE_OBJECT|UNIQUE_SESSION_NAME",
        DBMS_PREPROCESSOR: "GET_DOCUMENTATION|GET_PROCEDURE_INFO|GET_POST_PATCHED_SOURCE|" +
          "GET_PRE_PATCHED_SOURCE",
        DBMS_XMLPARSER:
          "PARSE|PARSEBUFFER|PARSECDATA|PARSEDTD|FREEPARSER|SETPARSER|GETPARSER|SETPROPERTY|" +
          "GETPROPERTY|SETBASEURL|GETBASEURL|SETHANDLER|SETDOCTYPE|GETDOCTYPE|" +
          "SETEXTERNALSUBSET|GETEXTERNALSUBSET",
        DBMS_XMLDOM:
          "GETELEMENTSBYTAGNAME|MAKENODE|GETNODETYPE|GETNODENAME|GETNODEVALUE|SETNODEVALUE|" +
          "GETPARENTNODE|GETFIRSTCHILD|GETLASTCHILD|GETNEXTSIBLING|GETPREVIOUSSIBLING|" +
          "GETATTRIBUTES|GETOWNERDOCUMENT|GETDOCUMENTELEMENT|CREATEELEMENT|CREATEATTRIBUTE|" +
          "CREATETEXTNODE|CREATECDATASECTION|CREATECOMMENT|CREATEPROCESSINGINSTRUCTION|" +
          "APPENDCHILD|REMOVECHILD|REPLACECHILD|INSERTBEFORE|SETATTRIBUTE|GETATTRIBUTE|" +
          "GETTEXT|SETTEXT|HASCHILDNODES|HASATTRIBUTES|GETLENGTH|ITEM",
        DBMS_XSLPROCESSOR: "SELECTNODES|SELECTSINGLENODE|PROCESSXML|SETPARAMETER|GETPARAMETER|" +
          "SETPROPERTY|GETPROPERTY",
        UTL_FILE:
          "FOPEN|FOPEN_NCHAR|FCLOSE|FCLOSE_ALL|GET_LINE|PUT|PUT_LINE|PUTF|NEW_LINE|FFLUSH|" +
          "FREMOVE|FRENAME|FCOPY|FGETATTR|IS_OPEN|FILE_TYPE|READ_ONLY|WRITE_ONLY|" +
          "INVALID_FILENAME|INVALID_MODE|INVALID_FILEHANDLE|INVALID_OPERATION|READ_ERROR|" +
          "WRITE_ERROR|INTERNAL_ERROR|CHARSETMISMATCH",
        UTL_HTTP:
          "REQUEST|REQUEST_PIECES|BEGIN_REQUEST|END_REQUEST|SET_HEADER|GET_RESPONSE|" +
          "BEGIN_RESPONSE|END_RESPONSE|SET_BODY_CHARSET|GET_BODY_CHARSET|READ_TEXT|" +
          "READ_LINE|READ_RAW|WRITE_TEXT|WRITE_LINE|WRITE_RAW|SET_PROXY|SET_AUTHENTICATION|" +
          "SET_PERSISTENT_CONN_SUPPORT|SET_TRANSFER_TIMEOUT|GET_DETAILED_SQLERRM|" +
          "SET_FOLLOW_REDIRECT|SET_COOKIE_SUPPORT|SET_WALLET|URL_ENCODE",
        UTL_SMTP: "OPEN_CONNECTION|HELO|EHLO|MAIL|RCPT|OPEN_DATA|CLOSE_DATA|WRITE_DATA|" +
          "WRITE_RAW_DATA|COMMAND|REPLY|QUIT|CLOSE_CONNECTION|AUTH|AUTH_LOGIN|" +
          "AUTH_CRAM_MD5|HELP|NOOP|RSET|VRFY|EXPN",
        UTL_RAW: "CAST_TO_RAW|CAST_TO_VARCHAR2|CAST_TO_BINARY_INTEGER|CAST_FROM_BINARY_INTEGER|" +
          "CAST_TO_NUMBER|CAST_FROM_NUMBER|CAST_TO_NVARCHAR2|CAST_FROM_NVARCHAR2|CONCAT|LENGTH|" +
          "SUBSTR|OVERLAY|COPIES|XRANGE|REVERSE|TRANSLATE|TRANSLITERATE|BIT_AND|BIT_OR|" +
          "BIT_XOR|BIT_COMPLEMENT|COMPARE|CONVERT|BASE64_ENCODE|BASE64_DECODE|HEXTORAW|" +
          "RAWTOHEX|RAWTONHEX",
        UTL_INADDR: "GET_HOST_ADDRESS|GET_HOST_NAME|GET_LOCAL_HOST_NAME|GET_LOCAL_HOST_ADDRESS",
        UTL_ENCODE: "BASE64_ENCODE|BASE64_DECODE|QUOTED_PRINTABLE_ENCODE|" +
          "QUOTED_PRINTABLE_DECODE|MIMEHEADER_DECODE|MIMEHEADER_ENCODE|TEXT_ENCODE|" +
          "TEXT_DECODE|UUENCODE|UUDECODE|XXENCODE|XXDECODE|COMPOSITE_ENCODE|COMPOSITE_DECODE",
        UTL_COMPRESS: "LZ_COMPRESS|LZ_UNCOMPRESS|LZ_COMPRESS_SUBSTRING|LZ_UNCOMPRESS_SUBSTRING",
        UTL_MATCH: "EDIT_DISTANCE|EDIT_DISTANCE_SIMILARITY|JARO_WINKLER|" +
          "JARO_WINKLER_SIMILARITY",
        UTL_I18N: "RAW_TO_CHAR|CHAR_TO_RAW|MAP_TO_SHORT_NAME|MAP_FROM_SHORT_NAME|" +
          "MAP_CHARSET_TO_ORACLE|MAP_CHARSET_FROM_ORACLE|GET_TRANSLATION|" +
          "GET_AVAILABLE_LANGUAGES|GET_AVAILABLE_TERRITORIES|GET_DEFAULT_CHARSET|" +
          "GET_DEFAULT_LANGUAGE|GET_DEFAULT_TERRITORY|TRANSLITERATE",
        UTL_TCP: "OPEN_CONNECTION|CLOSE_CONNECTION|CLOSE_ALL_CONNECTIONS|WRITE_LINE|" +
          "WRITE_TEXT|WRITE_RAW|READ_LINE|READ_TEXT|READ_RAW|FLUSH|SET_TIMEOUT|GET_TIMEOUT|" +
          "GET_PEER_ADDRESS|GET_PEER_PORT",
        UTL_MAIL: "SEND|SEND_ATTACH_RAW|SEND_ATTACH_VARCHAR2|SEND_ATTACH_BLOB|SEND_ATTACH_CLOB",
        UTL_URL: "ESCAPE|UNESCAPE",
        HTP: "PRINT|PRN|PRINTS|PS|PRINTC|PC|P|BUF|INIT|SHOWPAGE|ADDBUF|GET_CLOB",
        HTF: "BOLD|ITALIC|UNDERLINE|STRIKE|SUPER|SUB|BIG|SMALL|FONTOPEN|FONTCLOSE|HEADER|" +
          "ANCHOR|IMG|IMAGE|LISTINGOPEN|LISTINGCLOSE|COMMENT|PARA|NL|BR|HR|OLOPEN|" +
          "OLCLOSE|ULOPEN|ULCLOSE|LI|DLOPEN|DLCLOSE|DT|DD|TABLEOPEN|TABLECLOSE|CAPTION|" +
          "FORMOPEN|FORMCLOSE|FORMCHECKBOX|FORMHIDDEN|FORMIMAGE|FORMPASSWORD|FORMRADIO|" +
          "FORMRESET|FORMSUBMIT|FORMTEXT|FORMTEXTAREA|FORMSELECTOPEN|FORMSELECTOPTION|" +
          "FORMSELECTCLOSE|FORMTEXTAREAOPEN|FORMTEXTAREACLOSE",
        OWA_UTIL: "PRINT_CLOB|BIND_VARIABLES|CELLSPRUN|SHOWPAGE|REDIRECT_URL|" +
          "GET_OWA_SERVER|GET_PROCEDURE|GET_CGI_ENV|PRINT_CHARSET_HTTP_HEADER|SHOWSOURCE|" +
          "STATUS_LINE|MIME_HEADER|TABLEPRINT|SHOWHTML",
        OWA_SEC: "SET_PROTECTION_REALM|SET_AUTHORIZATION|SET_USER|GET_USER|GET_PASSWORD"
      };

      // Flattened views used by the highlight rules and the keyword completion list.
      var packageNames = Object.keys(builtinPackages);
      var packageMembers = {};
      packageNames.forEach(function (name) {
        builtinPackages[name].split("|").forEach(function (member) {
          packageMembers[member] = true;
        });
      });
      var packageMemberNames = Object.keys(packageMembers);

      var keywordMapper = this.createKeywordMapper({
          "support.function": builtinFunctions,
          "keyword": keywords,
          "constant.language": builtinConstants,
          "support.constant": builtinExceptions,
          "storage.type": dataTypes
        }, "identifier", true);

      // Also offer "PACKAGE.MEMBER" entries to the Ace keyword completer.
      var packageCompletions = [];
      packageNames.forEach(function (name) {
        builtinPackages[name].split("|").forEach(function (member) {
          packageCompletions.push(name + "." + member);
        });
      });
      this.$keywordList = (this.$keywordList || []).concat(packageCompletions);

      this.$rules = {
        start: [
          {
              token : "comment",
              regex : "--.*$"
          }, {
              token : "comment",
              start : "/\\*",
              end : "\\*/"
          }, {
              token : "string", // q-quote literal, e.g. q'[...]', q'{...}', q'(...)', q'<...>', q'!...!'
              regex : "[nN]?[qQ]'(?:\\[.*?\\]|\\{.*?\\}|\\(.*?\\)|<.*?>|([^\\[\\]{}()<>'\\s]).*?\\1)'"
          }, {
              token : "string", // hexadecimal raw literal, e.g. X'4D'
              regex : "[xX]'[0-9A-Fa-f]*'"
          }, {
              token : "variable", // double-quoted identifier
              regex : '"(?:""|[^"])*"'
          }, {
              token : "string", // national string literal N'...'
              regex : "[nN]'",
              next : "single_quote"
          }, {
              token : "string", // single-quoted string with '' escape, supports multiple lines
              regex : "'",
              next : "single_quote"
          }, {
              // PL/SQL block terminators: "END IF" and "END LOOP" close statements that do not
              // open a foldable block, "END CASE" closes a CASE statement.
              token : ["keyword", "text", "keyword"],
              regex : "(END)(\\s+)(IF|LOOP|CASE)\\b",
              caseInsensitive : true
          }, {
              token : ["keyword", "text", "support.constant"], // EXCEPTION WHEN OTHERS
              regex : "(WHEN)(\\s+)(OTHERS)\\b"
          }, {
              token : ["keyword", "text", "keyword"], // BULK COLLECT INTO / EXECUTE IMMEDIATE
              regex : "(BULK|EXECUTE)(\\s+)(COLLECT|IMMEDIATE)\\b"
          }, {
              token : ["support.class", "punctuation.operator", "support.function"], // DBMS_OUTPUT.PUT_LINE
              regex : "(" + packageNames.join("|") + ")(\\.)(" + packageMemberNames.join("|") + ")\\b"
          }, {
              token : "storage.type", // %TYPE, %ROWTYPE, %NOTFOUND etc.
              regex : "%[a-zA-Z_][a-zA-Z0-9_$#]*"
          }, {
              token : "variable.parameter", // bind variable :name or :1
              regex : ":[a-zA-Z_][a-zA-Z0-9_$#]*|:\\d+"
          }, {
              token : "variable.parameter", // substitution variable &name, &1 or &&name
              regex : "&&?[a-zA-Z0-9_][a-zA-Z0-9_$#]*"
          }, {
              token : "keyword", // PL/SQL label <<label>>
              regex : "<<[a-zA-Z_][a-zA-Z0-9_$#]*>>"
          }, {
              token : "constant.numeric", // integer, decimal and binary float/double literals (1f, 1.5d)
              regex : "[+-]?\\d+(?:\\.\\d+)?(?:[eE][+-]?\\d+)?[fFdD]?\\b"
          }, {
              token : keywordMapper,
              regex : "[a-zA-Z_][a-zA-Z0-9_$#]*"
          }, {
              token : "keyword.operator",
              regex : "\\(\\+\\)|:=|=>|\\|\\||\\*\\*|\\.\\.|<<|>>|<=|>=|<>|!=|\\^=|~=|[-+*/%<>=!&|^~@:]"
          }, {
              token : "paren.lparen",
              regex : "[\\[\\(\\{]"
          }, {
              token : "paren.rparen",
              regex : "[\\]\\)\\}]"
          }, {
              token : "punctuation.operator",
              regex : "[,;.]"
          }, {
              token : "text",
              regex : "\\s+"
          }
        ],
        single_quote: [
          {
              token : "string",
              regex : "''"
          }, {
              token : "string",
              regex : "'",
              next : "start"
          },
          {
              defaultToken : "string"
          }
        ]
      };

      this.normalizeRules();
    };

    OracleHighlightRules.metaData = {
      fileTypes: ["oracle", "plsql", "sql"],
      name: "Oracle",
      scopeName: "source.oracle"
    };

    oop.inherits(OracleHighlightRules, TextHighlightRules);

    exports.OracleHighlightRules = OracleHighlightRules;
});

ace.define("ace/mode/folding/oracle",["require","exports","module","ace/lib/oop","ace/range","ace/mode/folding/fold_mode"], function(require, exports, module) {
    "use strict";

    var oop = require("../../lib/oop");
    var Range = require("../../range").Range;
    var BaseFoldMode = require("./fold_mode").FoldMode;

    var FoldMode = exports.FoldMode = function() {};
    oop.inherits(FoldMode, BaseFoldMode);

    (function() {
        this.foldingStartMarker = /\b(?:CASE|BEGIN)\b/i;
        this.foldingStopMarker = /\bEND\b/i;

        // Returns the column and value of the first token opening a foldable block
        // (BEGIN or CASE, but not the CASE of "END CASE") on the row, or null.
        this.findStart = function(session, row) {
            var tokens = session.getTokens(row);
            var column = 0;
            var previousKeyword = "";
            for (var i = 0; i < tokens.length; i++) {
                var token = tokens[i];
                var tokenColumn = column;
                column += token.value.length;
                if (token.type !== "keyword") {
                    if (token.type !== "text") {
                        previousKeyword = "";
                    }
                    continue;
                }
                var value = token.value.toUpperCase();
                if (value === "BEGIN" || (value === "CASE" && previousKeyword !== "END")) {
                    return { column: tokenColumn, value: token.value };
                }
                previousKeyword = value;
            }
            return null;
        };

        this.getFoldWidget = function(session, foldStyle, row) {
            if (this.findStart(session, row)) {
                return "start";
            }
            if (foldStyle == "markbeginend" && /\bEND\b/i.test(session.getLine(row))) {
                return "end";
            }
            return "";
        };

        this.getFoldWidgetRange = function(session, foldStyle, row) {
            var start = this.findStart(session, row);
            if (!start) {
                return;
            }
            var startColumn = start.column + start.value.length;
            var maxRow = session.getLength();
            var depth = 1;
            var endRow = row;
            var endColumn = startColumn;
            // Scan the tokens following the opening keyword (same row first, then the following rows).
            for (var r = row; r < maxRow && depth > 0; r++) {
                var tokens = session.getTokens(r);
                var column = 0;
                for (var i = 0; i < tokens.length && depth > 0; i++) {
                    var token = tokens[i];
                    var tokenColumn = column;
                    column += token.value.length;
                    if (r === row && tokenColumn < startColumn) {
                        continue;
                    }
                    if (token.type !== "keyword") {
                        continue;
                    }
                    var value = token.value.toUpperCase();
                    if (value === "END") {
                        // Look at the next keyword on the same row: "END IF" and "END LOOP" close
                        // IF / LOOP statements which do not open a fold, "END CASE" closes a CASE.
                        var j = i + 1;
                        while (j < tokens.length && tokens[j].type === "text") {
                            j++;
                        }
                        if (j < tokens.length && tokens[j].type === "keyword") {
                            var follower = tokens[j].value.toUpperCase();
                            if (follower === "IF" || follower === "LOOP") {
                                i = j;
                                continue;
                            }
                            if (follower === "CASE") {
                                i = j;
                            }
                        }
                        depth--;
                        endRow = r;
                        endColumn = column;
                    } else if (value === "BEGIN" || value === "CASE") {
                        depth++;
                    }
                }
            }
            if (depth === 0 && endRow > row) {
                return new Range(row, startColumn, endRow, endColumn);
            }
        };
    }).call(FoldMode.prototype);
});

ace.define("ace/mode/oracle",["require","exports","module","ace/lib/oop","ace/mode/text","ace/mode/oracle_highlight_rules","ace/mode/folding/oracle"], function(require, exports, module) {
    "use strict";

    var oop = require("../lib/oop");
    var TextMode = require("./text").Mode;
    var OracleHighlightRules = require("./oracle_highlight_rules").OracleHighlightRules;
    var FoldMode = require("./folding/oracle").FoldMode;

    var Mode = function() {
        this.HighlightRules = OracleHighlightRules;
        this.foldingRules = new FoldMode();
    };
    oop.inherits(Mode, TextMode);

    (function() {
        this.lineCommentStart = "--";
        this.blockComment = { start: "/*", end: "*/" };
        this.$id = "ace/mode/oracle";

        this.getCompletions = function(state, session, pos, prefix) {
            var keywords = this.$keywordList || this.$createKeywordList();
            return keywords.map(function(word) {
                return {
                    ignoreCase: true,
                    name: word,
                    value: word,
                    upperCaseValue: word.toUpperCase(),
                    score: 1,
                    meta: "keyword"
                };
            });
        };
    }).call(Mode.prototype);

    exports.Mode = Mode;
});
