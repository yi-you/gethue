# Hue Oracle 支持工作计划

## 1. 目标与范围

### 1.1 目标

让 Hue 的 SQL 编辑器对 Oracle 连接提供完整的语言支持，分为两条主线：

1. **Oracle SQL 语法**：自动补全（autocomplete）、语法解析与校验、语法高亮、函数/关键字参考、标识符引号规则。
2. **Oracle PL/SQL**：PL/SQL 语句切分（statement split）、PL/SQL 语法解析与补全、高亮、后端执行链路适配。

### 1.2 范围

- 前端以 `desktop/core/src/desktop/js/parse` 为核心：新增独立 `oracle` dialect parser 和 `plsqlStatementsParser`。
- 编辑器侧：Ace 高亮模式、补全/语法解析仓库注册、语法检查 worker 白名单。
- 后端侧：`desktop/libs/notebook/src/notebook/sql_utils.py` 的 Oracle/PL/SQL 语句切分与分号处理，以及 `sql_alchemy.py` 执行链路验证。
- 参考数据：`desktop/core/src/desktop/js/sql/reference/oracle/` 关键字与 UDF 文档。
- 不在首期范围（可按需追加）：Oracle 元数据浏览增强、优化器/兼容性分析、完整 PL/SQL 包成员类型推断、Oracle 全量函数文档。

## 2. 现状与差距

| 能力 | 当前状态 | 目标状态 | 关键位置 |
| --- | --- | --- | --- |
| Oracle SQL 补全/语法解析 | `sqlParserRepository` 无 `oracle`，回退 `generic` | 独立 `oracle` autocomplete/syntax parser | `desktop/core/src/desktop/js/parse/sql/sqlParserRepository.ts`、`parse/sql/generic/jison/` |
| Oracle PL/SQL 语句切分 | `getStatementsParser` 仅区分 `hplsql`，Oracle 走 `sqlStatementsParser`，按每个 `;` 切分 | 新增 block-aware 的 PL/SQL parser，按 `;`/`/`/最外层 `END;` 正确切分 | `desktop/core/src/desktop/js/parse/utils.ts`、`parse/jison/sqlStatementsParser.jison` |
| 后端语句切分 | `sql_utils.py` 只对 `hplsql` 特判，且 `strip_trailing_semicolon` 会剥掉 `END;` | Oracle 分支保留 PL/SQL 块、识别 `/`、保留 `END;` | `desktop/libs/notebook/src/notebook/sql_utils.py` |
| 语法高亮 | `editor2.mako` / `editor_m.mako` 已配置 `ace/mode/oracle`，但 `ext/ace/mode-oracle.js` 不存在，`aceHelper.ts` 无映射 | 新增 Oracle/PL/SQL Ace mode 并接入映射 | `desktop/core/src/desktop/js/ext/aceHelper.ts`、`desktop/libs/notebook/src/notebook/templates/editor2.mako` |
| 关键字/UDF 参考 | `sqlReferenceRepository` 无 `oracle`，回退 `generic` | 新增 `sql/reference/oracle/` | `desktop/core/src/desktop/js/sql/reference/sqlReferenceRepository.ts` |
| 连接器配置 | `types.py` 中 Oracle 的 `sql_identifier_quote` 为反引号，`has_reference_*` 为 `False` | 引号改为 `"`，按需打开参考数据开关 | `desktop/core/src/desktop/lib/connectors/types.py` |
| 语法检查 worker | `AceLocationHandler` 仅对 `impala`/`hive`/`sparksql` 启用 | 视需要为 `oracle` 启用 | `desktop/core/src/desktop/js/apps/editor/components/aceEditor/AceLocationHandler.ts` |

## 3. 总体方案

### 3.1 相关链路

- **语句切分**：`AceLocationHandler.parseForStatements()` / `apps/editor/execution/api.ts` / `apps/notebook/snippet.js` → `getStatementsParser(connector).parse(text)` → 返回 `ParsedSqlStatement[]`。
- **补全与语法解析**：`AceEditor.vue` / `SqlAutocompleter` / `sqlLocationWebWorker` / `sqlSyntaxWebWorker` → `sqlParserRepository.getAutocompleteParser(dialect)` / `getSyntaxParser(dialect)` → `oracleAutocompleteParser.js` / `oracleSyntaxParser.js`。
- **执行**：前端 `SqlExecutable` → `/notebook/api/execute` → 后端 `sql_alchemy.py` → `_get_current_statement` → `sql_utils.get_current_statement` → `get_statements` / `split_statements`。

### 3.2 关键设计决策

1. **新增独立 `oracle` dialect**：不修改 `generic` 的行为。参照 `flink` 的方式，在 `parse/sql/oracle/jison/structure.json` 中通过 `../../generic/jison/...` 引用通用文法模块，Oracle 特有语法放在本地 jison 文件中扩展/覆盖。
2. **新增 `plsqlStatementsParser`**：实现统一的 `SqlStatementsParser` 接口，按仓库 jison 规范实现（也可手写 TS 扫描器，只要接口和输出结构一致），在 `getStatementsParser` 中按 `connector.dialect === 'oracle'` 分发。
3. **PL/SQL 切分规则**：
   - 普通 SQL 用 `;` 作为分隔符。
   - PL/SQL 块（`DECLARE`/`BEGIN` 开头，或 `CREATE [OR REPLACE] PROCEDURE|FUNCTION|TRIGGER|PACKAGE [BODY]|TYPE BODY` 开头）内部 `;` 不切分。
   - 块结束于匹配的最外层 `END;`，或单独一行的 `/`；`/` 不作为 `statement` 文本的一部分（避免把 SQL*Plus 命令发给 JDBC）。
   - `BEGIN` 增加嵌套深度；`END IF`/`END LOOP`/`END CASE` 不减少块深度；支持 `END <label>;`、嵌套 `BEGIN...END`、`CASE ... END CASE`。
   - 字符串（`'...'`、`q'[...]'`、`N'...'`）、注释（`--`、`/* */`）、双引号标识符内的 `;`/`/` 不切分；`a / b` 除号不误切。
4. **Oracle 标识符与字符串规则**：标识符使用 `"..."`，字符串使用 `'...'`，支持 `q'[...]'`、`N'...'`、绑定变量 `:name`/`:1`、替换变量 `&name`；修正连接器 `sql_identifier_quote` 并适配补全的引号追加逻辑。
5. **前后端规则对齐**：前端 `plsqlStatementsParser` 与后端 `sql_utils.py` 使用一致的切分规则和同一组测试用例，避免前端切对、后端二次切碎或剥掉 `END;`。

## 4. 工作分解

### 阶段 0：脚手架与基线（P0）

- [ ] **0.1 创建 `parse/sql/oracle/` 目录**
  - 新增 `jison/structure.json`（参照 `flink`，引用 `../../generic/jison/...` 通用模块）。
  - 新增 `jison/sql.jisonlex`（先复制 `generic` 的 lexer，后续增量加入 Oracle 关键字）。
  - 新增 `sqlParseSupport.js`（复制 `generic` 的 support 并调整）。
  - 新增 `test/` 目录。
- [ ] **0.2 注册 Oracle parser**
  - 在 `parse/sql/sqlParserRepository.ts` 的 `AUTOCOMPLETE_MODULES` 和 `SYNTAX_MODULES` 增加 `oracle` 懒加载项。
  - 执行 `cd tools/jison && node generateParsers.js oracle` 生成 `oracleAutocompleteParser.js` 与 `oracleSyntaxParser.js`。
- [ ] **0.3 建立基线测试**
  - 复制 `generic` 测试为 `oracle` 基线测试，确认基础 SQL 解析、补全、locations 测试全部通过。
- [ ] **0.4 修正连接器配置**
  - `desktop/core/src/desktop/lib/connectors/types.py` 中 Oracle 的 `sql_identifier_quote` 从反引号改为 `"`。
  - 评估并确认 Oracle 的 `has_catalog` / `has_database` / `has_use_statement` 语义与元数据 API 的配合。
- [ ] **0.5 接入 Ace 高亮模式**
  - 新增 `desktop/core/src/desktop/js/ext/ace/mode-oracle.js`（初始 Oracle SQL 关键字、数据类型、内置函数）。
  - 在 `desktop/core/src/desktop/js/ext/aceHelper.ts` 中 `import 'ext/ace/mode-oracle'`，并在 `DIALECT_ACE_MODE_MAPPING` 增加 `oracle: 'ace/mode/oracle'`。
  - 核对 `editor2.mako` / `editor_m.mako` 已配置的 `oracle.aceMode` 能正常加载。
- [ ] **0.6 预留语句切分分发**
  - 在 `parse/utils.ts` 的 `getStatementsParser` 中增加 `oracle` 分支（可先指向通用 parser，阶段 2.1 替换为 `plsqlStatementsParser`）。

**验收标准**：
- Oracle 连接下补全/语法解析不再回退 `generic` 模块。
- 编辑器使用 `ace/mode/oracle` 高亮。
- `npm run test -- oracleAutocompleteParser oracleSyntaxParser` 通过基线测试。

### 阶段 1：Oracle SQL 语法（P0）

#### 1.1 词法与基础元素

- [ ] Oracle 关键字（保留/非保留）：`VARCHAR2`、`NUMBER`、`CONNECT`、`PRIOR`、`START`、`NOCYCLE`、`ROWNUM`、`SYSDATE`、`DUAL`、`MINUS`、`MERGE`、`PIVOT`、`UNPIVOT`、`FETCH`、`OFFSET`、`IDENTITY`、`GENERATED`、`TABLESPACE`、`SEQUENCE`、`SYNONYM`、`EXPLAIN`、`PLAN`、`AUTHID`、`PRAGMA` 等。
- [ ] 数据类型：`VARCHAR2`、`NVARCHAR2`、`NUMBER`、`DATE`、`TIMESTAMP`、`INTERVAL`、`CLOB`、`NCLOB`、`BLOB`、`RAW`、`LONG`、`ROWID`、`UROWID`、`BFILE`、`XMLTYPE`、`BINARY_FLOAT`、`BINARY_DOUBLE`、`PLS_INTEGER`、`SYS_REFCURSOR` 等。
- [ ] 运算符与字面量：`||` 拼接、`:=`、`=>`、`(+)` 外连接、`q'[...]'` / `N'...'` 字符串、绑定变量 `:name`/`:1`、`&substitution`、`/*+ hint */`。
- [ ] `determineCase` 与 statement type location 覆盖 Oracle 语句类型（`SELECT`/`INSERT`/`UPDATE`/`DELETE`/`MERGE`/`CREATE`/`ALTER`/`DROP`/`TRUNCATE`/`EXPLAIN`/`GRANT`/`REVOKE`/`COMMENT`）。

**验收**：上述 token 能正确解析；关键字/类型/函数进入补全候选；双引号标识符的 location 准确。

#### 1.2 SELECT 与查询语法

- [ ] `SELECT ... FROM DUAL`、`WITH`（含递归）、`UNION`/`UNION ALL`/`INTERSECT`/`MINUS`。
- [ ] 层次查询：`CONNECT BY [NOCYCLE] PRIOR`、`START WITH`、`LEVEL`、`ORDER SIBLINGS BY`、`SYS_CONNECT_BY_PATH`、`CONNECT_BY_ROOT`。
- [ ] 行限制与锁：`ROWNUM`、`FETCH FIRST n ROWS ONLY`、`OFFSET m ROWS`、`FOR UPDATE [OF ...] [NOWAIT | WAIT n | SKIP LOCKED]`。
- [ ] 分析/聚合增强：`OVER (PARTITION BY ... ORDER BY ... ROWS/RANGE ...)`、`KEEP (DENSE_RANK FIRST/LAST ORDER BY ...)`、`WITHIN GROUP (ORDER BY ...)`、`LISTAGG`。
- [ ] 其他：`(+)` 外连接、`PIVOT`/`UNPIVOT`（P1）、`CASE`/`DECODE`、`EXISTS`/`IN`/`ANY`/`ALL`。

**验收**：补全能给出表/列/别名/关键字/函数建议；标识符 location 准确；`oracleAutocompleteParser.Locations.test.js` 通过。

#### 1.3 DML / DDL

- [ ] `INSERT`：`INSERT INTO ... VALUES`、`INSERT ... SELECT`、`INSERT ALL`/`INSERT FIRST`、`RETURNING ... INTO`（P1）。
- [ ] `UPDATE`（含子查询、`RETURNING`）、`DELETE`（含子查询、`RETURNING`）。
- [ ] `MERGE INTO ... USING ... ON ... WHEN MATCHED / WHEN NOT MATCHED`。
- [ ] `CREATE TABLE`：Oracle 数据类型、约束（PK/FK/UK/CHECK/NOT NULL/DEFAULT）、`GENERATED [ALWAYS | BY DEFAULT] AS IDENTITY`、分区（`PARTITION BY RANGE/LIST/HASH`）、`TABLESPACE`/`STORAGE`（可宽松解析）、`CREATE TABLE ... AS SELECT`、`GLOBAL TEMPORARY TABLE`。
- [ ] `ALTER TABLE` 常用操作（ADD/MODIFY/DROP/RENAME/ENABLE/DISABLE CONSTRAINT 等）、`DROP TABLE`、`TRUNCATE TABLE`。
- [ ] `CREATE [OR REPLACE] VIEW`、`CREATE [UNIQUE|BITMAP] INDEX`、`CREATE SEQUENCE`、`CREATE [OR REPLACE] SYNONYM`、`COMMENT ON`、`EXPLAIN PLAN FOR`、`GRANT`/`REVOKE`、`ALTER SESSION`（P1）。
- [ ] `DROP INDEX` / `DROP SEQUENCE` / `DROP SYNONYM` / `DROP VIEW`。

**验收**：上述语句能解析并通过语法检查；DDL 补全建议合理；`sqlExecutable` 的 DDL 缓存逻辑不受影响。

#### 1.4 函数与参考数据

- [ ] 新增 `desktop/core/src/desktop/js/sql/reference/oracle/reservedKeywords.ts`（Oracle 保留字集合）。
- [ ] 新增 `desktop/core/src/desktop/js/sql/reference/oracle/udfReference.ts`（常用内置函数/聚合/分析函数：`NVL`、`NVL2`、`DECODE`、`TO_CHAR`、`TO_DATE`、`TO_NUMBER`、`TRUNC`、`ROUND`、`SUBSTR`、`INSTR`、`LENGTH`、`LISTAGG`、`ROW_NUMBER`、`RANK`、`LAG`/`LEAD` 等）。
- [ ] `sqlReferenceRepository.ts` 增加 `oracle` 的 `KEYWORD_REFS` 与 `UDF_REFS`。
- [ ] `types.py` 打开 `has_reference_language` / `has_reference_functions`。

**验收**：补全中函数提示带签名/描述；保留字高亮与过滤正确。

#### 1.5 编辑器与执行配置

- [ ] `AceLocationHandler.ts`：按需把 `oracle` 加入 syntax worker 白名单（`checkForSyntaxErrors` 与 `verifyExists` 的方言判断）。
- [ ] `sqlExecutable.ts`：检查 `defaultLimit` 注入逻辑，Oracle 不能生成 `LIMIT`；如需要限制应生成 `FETCH FIRST n ROWS ONLY` 或不启用自动限制。
- [ ] `sqlParseUtils.js` / `autocompleteResults.js`：适配 Oracle 双引号标识符的部分引用与引号追加（避免使用反引号）。

**验收**：编辑器高亮、补全、语法检查（如启用）、执行均正常。

### 阶段 2：Oracle PL/SQL（P0/P1）

#### 2.1 PL/SQL 语句切分器

- [ ] 新增 `desktop/core/src/desktop/js/parse/jison/plsqlStatementsParser.jison`（或手写 `parse/plsqlStatementsParser.ts`），实现 `SqlStatementsParser` 接口。
- [ ] 实现切分状态机：
  - 普通 SQL：`;` 分隔；`/` 仅在独占一行（行首且该行仅空白 + `/`）时作为分隔符。
  - PL/SQL 块：识别 `DECLARE`/`BEGIN` 匿名块，以及 `CREATE [OR REPLACE] PROCEDURE|FUNCTION|TRIGGER|PACKAGE [BODY]|TYPE BODY`。
  - 嵌套与结束：`BEGIN` 深度 +1；`END` 后跟 `IF`/`LOOP`/`CASE` 不减少深度，否则 -1；处理 `END <label>;`、嵌套 `BEGIN...END`。
  - 词法保护：单引号（含 `''`）、`q'[...]'`、`N'...'`、`--`、`/* */`、双引号标识符内的 `;`/`/` 不切分。
  - 输出 `ParsedSqlStatement`：`type`、`statement`（不包含独立行 `/`）、`location`、`firstToken`。
- [ ] 在 `tools/jison/parserDefinitions.js` 的 `FIXED_PARSER_DEFINITIONS` 中注册（若使用 jison），执行 `node generateParsers.js plsqlStatementsParser` 生成 `parse/plsqlStatementsParser.js`。
- [ ] 在 `parse/utils.ts` 的 `getStatementsParser` 中：`connector.dialect === 'oracle'` 返回 `plsqlStatementsParser`。
- [ ] 新增 `parse/plsqlStatementsParser.test.js`：复用 `runSharedStatementsParserTests`，并补充匿名块、存储过程、嵌套块、`END IF`/`END LOOP`/`END CASE`、标签、`/` 分隔、除号、字符串/注释、多语句混合等用例。
- [ ] 可选：在 `hue.js` 中暴露 `window.plsqlStatementsParser`（如有旧版 KO 代码通过 window 访问）。

**验收**：
- `BEGIN ... END; / SELECT 1 FROM dual;` 切为两条语句，块内 `;` 不切。
- `SELECT a / b FROM t;` 不被误切。
- `sqlStatementsParser` 与 `hplsqlStatementsParser` 回归测试通过。

#### 2.2 PL/SQL 语法解析（Autocomplete + Syntax）

- [ ] 在 `parse/sql/oracle/jison/plsql/` 下新增 PL/SQL 文法模块，并加入 `structure.json` 的 `autocomplete` 和 `syntax` 列表：
  - 匿名块：`[DECLARE ...] BEGIN ... [EXCEPTION ...] END;`
  - 存储程序：`CREATE [OR REPLACE] PROCEDURE`、`FUNCTION`、`TRIGGER`、`PACKAGE [BODY]`、`TYPE BODY`。
  - 声明：变量、常量、异常、游标、子类型、记录、集合、`%TYPE`、`%ROWTYPE`、`DEFAULT`/`:=`。
  - 控制流：`IF ... THEN ... ELSIF ... ELSE ... END IF;`、`CASE ... WHEN ... END CASE;`、`LOOP ... END LOOP;`、`WHILE ... LOOP`、`FOR ... IN ... LOOP`（含 `REVERSE`）、`EXIT [WHEN]`、`CONTINUE [WHEN]`、`GOTO`、`NULL;`。
  - 其他：`RETURN`、`RAISE`、`EXECUTE IMMEDIATE`、`OPEN`/`FETCH`/`CLOSE`、`FORALL`、`BULK COLLECT`、`PIPE ROW`、`PRAGMA`、`AUTHID`、`DETERMINISTIC`、`PARALLEL_ENABLE`、`RESULT_CACHE`、`EXCEPTION WHEN ... THEN`。
  - 嵌入 SQL：在 PL/SQL 内复用现有 `SELECT`/`INSERT`/`UPDATE`/`DELETE`/`MERGE` 文法与表/列补全。
- [ ] 词法扩展：`:=`、`=>`、`%`（`%TYPE`/`%ROWTYPE`）、`<<`/`>>`、`..`、`**`、`q'[...]'`、绑定变量 `:x`、PL/SQL 关键字（`EXCEPTION`、`PRAGMA`、`ELSIF`、`LOOP`、`WHILE` 等）。
- [ ] 处理与 SQL 语法的潜在冲突：`END`（SQL `CASE ... END` 与 PL/SQL `END;`）、`CASE`（表达式与语句）、`IF`（函数/条件）；通过独立 PL/SQL 规则与 lexer 上下文消歧。
- [ ] `oracleSyntaxParser` 接受上述 PL/SQL 语句且不误报语法错误。
- [ ] 补全：
  - P0：PL/SQL 关键字建议；嵌入 SQL 中的表/列补全；`parseSql` 返回的 locations 正确。
  - P1：局部变量/参数/游标/异常名称建议、包成员补全（`.` 后）、游标字段补全。
- [ ] 测试：新增 `oracleAutocompleteParser.PlSql.test.js` / `.test.json` 与 `oracleSyntaxParser.test.js` 中的 PL/SQL 用例。

**验收**：典型 PL/SQL 块在编辑器中可补全、语法解析正确、无错误标记；Oracle SQL 测试无回归。

#### 2.3 后端执行链路对齐

- [ ] `desktop/libs/notebook/src/notebook/sql_utils.py`：
  - `split_statements` 增加 Oracle/PL/SQL 扫描逻辑（块内 `;` 不切、独立行 `/` 作为终止/分隔、块结束识别）。
  - `get_statements` 对 Oracle PL/SQL 块不调用 `strip_trailing_semicolon`（保留 `END;`），普通 SQL 维持现状。
  - 确认 `get_current_statement` 的 `statements_count`、`previous_statement_hash` 行为正确。
- [ ] 在 `desktop/libs/notebook/src/notebook/sql_utils_tests.py` 增加 Oracle SQL / PL/SQL 切分与分号处理用例。
- [ ] 验证 `desktop/libs/notebook/src/notebook/connectors/sql_alchemy.py` 执行路径：PL/SQL 块传给 `connection.execute` 时 `/` 已排除、`END;` 保留；必要时调整 `sql_alchemy_tests.py`。
- [ ] 前端执行链路：`sqlExecutable.ts` 的 `getStatement()` 不对 Oracle 注入 `LIMIT`；`firstToken` 对 PL/SQL 块（`DECLARE`/`BEGIN`/`CREATE`）正确；`canExecuteInBatch()` 行为符合预期。

**验收**：Oracle 连接下执行匿名块与存储过程成功；SQL 与 PL/SQL 混合的多语句按顺序执行；后端不会二次切碎或剥掉 `END;`。

#### 2.4 Ace 高亮补充

- [ ] 在 `ext/ace/mode-oracle.js` 中补充 PL/SQL 关键字、数据类型、异常、内置包（如 `DBMS_OUTPUT`）、`:=`/`%TYPE`/标签/q-quote 高亮规则。

**验收**：PL/SQL 块高亮正确，与普通 SQL 关键字区分清晰。

### 阶段 3：集成验证与收尾

- [ ] 3.1 运行相关 Jest 测试：`npm run test -- parse`（或指定 oracle/statement parser 测试文件）。
- [ ] 3.2 运行 Python 测试：`desktop/libs/notebook/src/notebook/sql_utils_tests.py`、`desktop/libs/notebook/src/notebook/connectors/sql_alchemy_tests.py`（按项目测试方式执行）。
- [ ] 3.3 使用 Oracle 连接手工验证：
  - 自动补全：表/列/别名/关键字/函数/双引号标识符；
  - 语法高亮与语法检查；
  - 语句切分与活动语句高亮；
  - 执行单条 SQL、多条 SQL、匿名 PL/SQL 块、存储过程；
  - 错误定位（如启用 syntax worker）。
- [ ] 3.4 运行 `npm run lint` 与 `npm run prettier-fix`（仅针对改动文件），确认生成的 parser 与源文法同步。
- [ ] 3.5 回归验证 `generic`/`hive`/`impala`/`presto`/`flink` 等现有 dialect parser 测试不受影响（尤其修改共享 `sqlParseUtils` / `sqlParseSupport` 时）。
- [ ] 3.6 按团队需要补充开发文档或变更说明。

## 5. 文件变更清单

| 文件/目录 | 变更内容 | 阶段 |
| --- | --- | --- |
| `desktop/core/src/desktop/js/parse/sql/oracle/jison/structure.json` | 新增 Oracle dialect 结构定义 | 0 |
| `desktop/core/src/desktop/js/parse/sql/oracle/jison/sql.jisonlex` | 新增 Oracle lexer | 0/1/2 |
| `desktop/core/src/desktop/js/parse/sql/oracle/jison/**/*.jison` | 新增 Oracle SQL 与 PL/SQL 文法模块 | 1/2 |
| `desktop/core/src/desktop/js/parse/sql/oracle/sqlParseSupport.js` | 新增 Oracle parser support | 0/1 |
| `desktop/core/src/desktop/js/parse/sql/oracle/oracleAutocompleteParser.js` | 生成产物 | 0/1/2 |
| `desktop/core/src/desktop/js/parse/sql/oracle/oracleSyntaxParser.js` | 生成产物 | 0/1/2 |
| `desktop/core/src/desktop/js/parse/sql/oracle/test/*` | 新增 Oracle parser 测试 | 0/1/2 |
| `desktop/core/src/desktop/js/parse/sql/sqlParserRepository.ts` | 注册 `oracle` autocomplete/syntax 模块 | 0 |
| `desktop/core/src/desktop/js/parse/jison/plsqlStatementsParser.jison` | 新增 PL/SQL 语句切分文法（若用 jison） | 2.1 |
| `desktop/core/src/desktop/js/parse/plsqlStatementsParser.js` | 生成产物 | 2.1 |
| `desktop/core/src/desktop/js/parse/plsqlStatementsParser.test.js` | 新增 PL/SQL 切分测试 | 2.1 |
| `desktop/core/src/desktop/js/parse/utils.ts` | `getStatementsParser` 增加 `oracle` 分发 | 0/2.1 |
| `tools/jison/parserDefinitions.js` | 注册 `plsqlStatementsParser` 定义 | 2.1 |
| `desktop/core/src/desktop/js/ext/ace/mode-oracle.js` | 新增 Oracle/PL/SQL Ace mode | 0/2.4 |
| `desktop/core/src/desktop/js/ext/aceHelper.ts` | 导入 mode 并增加 `oracle` 映射 | 0 |
| `desktop/core/src/desktop/js/sql/reference/oracle/reservedKeywords.ts` | 新增 Oracle 保留字 | 1.4 |
| `desktop/core/src/desktop/js/sql/reference/oracle/udfReference.ts` | 新增 Oracle UDF 参考 | 1.4 |
| `desktop/core/src/desktop/js/sql/reference/sqlReferenceRepository.ts` | 注册 oracle 关键字/UDF 引用 | 1.4 |
| `desktop/core/src/desktop/js/parse/sql/sqlParseUtils.js` | 按需适配双引号标识符部分引用/引号追加 | 1.5 |
| `desktop/core/src/desktop/js/apps/editor/components/aceEditor/AceLocationHandler.ts` | 按需将 oracle 加入语法检查/校验白名单 | 1.5 |
| `desktop/core/src/desktop/js/apps/editor/execution/sqlExecutable.ts` | 修正 Oracle 的 LIMIT 注入逻辑 | 1.5/2.3 |
| `desktop/core/src/desktop/lib/connectors/types.py` | 修正 Oracle 引号与参考数据开关 | 0/1.4 |
| `desktop/libs/notebook/src/notebook/sql_utils.py` | Oracle/PL/SQL 切分与分号处理 | 2.3 |
| `desktop/libs/notebook/src/notebook/sql_utils_tests.py` | 增加 Oracle/PL/SQL 测试 | 2.3 |
| `desktop/core/src/desktop/js/hue.js` | 可选：暴露 `window.plsqlStatementsParser` | 2.1 |

## 6. 测试计划

### 6.1 前端 Jest

- `npm run test -- oracleAutocompleteParser.test.js`
- `npm run test -- oracleSyntaxParser.test.js`
- `npm run test -- oracleAutocompleteParser.Locations.test.js`
- `npm run test -- plsqlStatementsParser.test.js`
- `npm run test -- sqlStatementsParser.test.js hplsqlStatementsParser.test.js`（回归）
- 覆盖矩阵：
  - Oracle SQL：`SELECT`/`INSERT`/`UPDATE`/`DELETE`/`MERGE`/`CREATE TABLE`/`ALTER TABLE`/`CREATE VIEW`/`CREATE INDEX`/`CREATE SEQUENCE`/`CREATE SYNONYM`/`EXPLAIN PLAN`/`GRANT`/`REVOKE`。
  - Oracle 查询特性：`CONNECT BY`、`START WITH`、`ROWNUM`、`FETCH FIRST`、`OVER`、`KEEP ... WITHIN GROUP`、`(+)`、`DUAL`、`MINUS`。
  - PL/SQL 切分：匿名块、存储过程、函数、触发器、包、嵌套块、`IF`/`LOOP`/`CASE`、标签、`/`、除号、字符串、`q'[...]'`、注释、混合多语句。
  - PL/SQL 解析：块声明、控制流、异常、游标、嵌入 SQL 的补全与 locations。

### 6.2 后端 Python

- `sql_utils_tests.py`：Oracle 普通 SQL 切分、PL/SQL 块切分、`/` 处理、`END;` 保留、混合多语句。
- `sql_alchemy_tests.py`：Oracle PL/SQL 执行路径（mock 或真实连接）。
- 回归现有 `hplsql` 与普通 SQL 切分测试。

### 6.3 手工验证

- 在 Hue Editor 选择 Oracle 连接：
  - 输入 `SELECT * FROM ` 触发补全，检查表/列/关键字/函数/双引号标识符。
  - 输入 PL/SQL 块，检查高亮、活动语句选择、语法错误提示（若启用）。
  - 分别执行单条 SQL、多条 SQL、匿名块、存储过程。
  - 检查语句切分边界与错误信息行号定位。

## 7. 风险与应对

| 风险 | 说明 | 应对 |
| --- | --- | --- |
| Jison 文法冲突/歧义 | PL/SQL 的 `END`/`CASE`/`IF`/`LOOP`、`%TYPE`、`:=` 可能与 SQL 文法冲突 | 独立 PL/SQL 文法模块增量加入，每个模块配套 `.test.json`；必要时通过 lexer 状态与优先级消歧 |
| `/` 语义冲突 | `/` 既是除号又是 SQL*Plus 分隔符 | 基于 `yylloc.first_column`/行首状态判断是否独占一行；补充 `a / b`、`/` 行测试 |
| 前后端切分不一致 | 前端切对但后端 `sql_utils.py` 再按 `;` 切碎或剥掉 `END;` | 前后端使用一致规则与同一组用例；后端增加 Oracle 分支 |
| Oracle 执行行为差异 | `cx_Oracle`/SQLAlchemy 对 PL/SQL 块末尾 `;` 与 `/` 的要求不同 | 保留 `END;`、排除 `/`；使用真实 Oracle 实例验证，必要时调整执行层 |
| 标识符引号不匹配 | 现有 `appendBacktick` 与 `sql_identifier_quote` 默认反引号，Oracle 应为双引号 | 修正连接器配置并在补全/引用逻辑中按方言适配，回归其他方言 |
| PL/SQL 补全复杂度 | 包成员、游标字段、变量类型推断工作量大 | 首期保证语法解析/切分/基础补全，语义级补全拆分为后续迭代 |
| 包体积与性能 | 新增两个 parser 会增大前端产物 | 通过 webpack 动态 import 懒加载 oracle chunk，检查构建产物大小 |

## 8. 待确认问题

- PL/SQL 首期范围：只做语句切分 + 语法解析/高亮，还是包含变量/游标/包成员补全？
- 是否启用 Oracle 的 syntax error worker（编辑器红色波浪线提示）？
- 是否有可用的 Oracle 实例用于真实执行联调？
- Oracle 元数据浏览、优化器、兼容性分析是否纳入后续计划？
- 函数参考数据范围：仅常用内置函数，还是需要全量 Oracle 函数文档？
