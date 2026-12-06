# UXQ-IMP-01-05：浏览器网络访问与重定向安全规范

**文档编号**：UXQ-IMP-01-05  
**文档名称**：浏览器网络访问与重定向安全规范  
**英文名称**：Browser Network Access and Redirect Security Specification  
**所属项目**：RegalPine UXQ  
**规范系列**：UXQ-IMP  
**版本**：1.0.0  
**状态**：Draft  
**规范性质**：安全架构规范 / 网络访问控制规范 / 浏览器执行规范

**上位规范：**

- UXQ-IMP-00-01：UXQ 架构与实现质量改进总纲规范
- UXQ-IMP-00-02：UXQ 改进实施与变更治理规范
- UXQ-IMP-00-03：UXQ 架构质量与验收评价规范
- UXQ-IMP-01-01：UX 评价维度体系与 Dimension Catalog 规范
- UXQ-IMP-01-02：评分计算与覆盖率治理规范
- UXQ-IMP-01-03：缺失数据处理与评分完整性规范
- UXQ-IMP-01-04：评分聚合与重复计分防护规范

---

## 1. 文档目的

### 1.1 建立背景

UXQ 使用 Playwright 实现真实浏览器执行能力。

浏览器执行过程中可能访问：

- 用户指定的目标网站。
- 页面引用的 JavaScript、CSS、图片和字体。
- 页面发起的 API 请求。
- 页面中的 iframe。
- 页面跳转目标。
- WebSocket 服务。
- 外部下载资源。
- 用户提供的认证状态和授权资源。

这些访问行为可能由用户显式指定，也可能由目标页面间接触发。

因此，即使入口 URL 已经通过授权，也不能据此认定整个执行过程中的所有网络请求都已经获得授权。

如果缺乏完整的网络安全控制，浏览器执行能力可能被滥用于：

1. 未授权访问内部网络。
2. 未授权访问本地服务。
3. SSRF（Server-Side Request Forgery）。
4. DNS Rebinding。
5. HTTP 重定向绕过访问白名单。
6. 访问云平台元数据服务。
7. 通过 WebSocket 等协议绕过 HTTP 访问控制。
8. 利用下载功能向本地文件系统写入非预期内容。
9. 利用浏览器认证状态访问未经授权的资源。
10. 通过大量网络请求造成资源耗尽。

这些问题不仅影响安全性，也影响 UXQ 的产品可信度和运行稳定性。

### 1.2 建立目标

建立统一的 Browser Network Security Architecture，定义：

1. URL 安全验证。
2. Origin 白名单管理。
3. DNS 解析与 IP 验证。
4. 私有网络访问控制。
5. SSRF 防护。
6. DNS Rebinding 防护。
7. HTTP 重定向逐跳验证。
8. HTTP 请求方法与副作用控制。
9. 浏览器网络通道治理。
10. WebSocket 访问控制。
11. Popup 和 iframe 访问控制。
12. 下载与文件系统安全。
13. TLS 与认证状态保护。
14. 网络资源限制。
15. 安全审计与异常管理。
16. 安全测试和验收。

### 1.3 核心目标

建立完整的网络安全控制链：

```text
Execution Authorization
         |
         v
URL Validation
         |
         v
Origin Authorization
         |
         v
DNS Resolution
         |
         v
IP Address Validation
         |
         v
Network Connection Enforcement
         |
         v
Request Policy Validation
         |
         v
Redirect Validation
         |
         v
Response Handling
         |
         v
Evidence / Artifact Management
```

### 1.4 适用范围

本规范适用于：

- Browser Adapter。
- Playwright Browser Session。
- Execution Profile。
- Browser Context。
- Network Request Interception。
- Network Egress Gateway。
- URL Validation。
- DNS Resolver。
- Artifact Management。
- Authentication State。
- Evidence Capture。
- CLI。
- Agent Skill。
- CI/CD 安全测试。

### 1.5 不适用范围

本规范不负责：

- 目标网站自身的服务器端安全。
- 用户目标系统的业务授权体系设计。
- 浏览器引擎内部漏洞修复。
- 对目标网站进行未经授权的渗透测试。
- 通用网络代理产品的完整功能设计。

UXQ 负责约束自身浏览器执行能力能够访问的资源和执行行为。

---

## 2. 安全威胁模型

### 2.1 安全保护对象

UXQ 必须保护：

1. UXQ 执行主机。
2. 执行容器或运行环境。
3. 内部网络。
4. 本地操作系统资源。
5. 云平台元数据服务。
6. 用户认证凭据。
7. 浏览器 Cookie。
8. LocalStorage。
9. 评价数据。
10. 证据文件。
11. 执行资源与运行配额。

### 2.2 威胁来源

威胁来源包括：

- 恶意或被攻陷的目标网站。
- 恶意重定向目标。
- 被污染的 DNS 响应。
- 不可信页面脚本。
- 恶意 iframe。
- 不可信第三方资源。
- 被篡改的 URL。
- 不可信 Execution Profile。
- 被滥用的认证状态。
- 被污染的下载响应。
- 恶意用户任务定义。

### 2.3 核心威胁分类

| 威胁                | 风险                       |
| ------------------- | -------------------------- |
| URL Parsing Attack  | 绕过 URL 验证              |
| Origin Bypass       | 绕过访问白名单             |
| SSRF                | 访问内部网络               |
| DNS Rebinding       | DNS 检查与实际连接不一致   |
| Redirect Bypass     | 重定向绕过安全策略         |
| Protocol Bypass     | 通过其他网络协议绕过控制   |
| Side Effect Abuse   | 未授权提交、删除或修改数据 |
| Credential Leakage  | Cookie 或凭据泄露          |
| File System Access  | 未授权读取或写入本地文件   |
| Resource Exhaustion | 网络请求导致资源耗尽       |

### 2.4 安全边界

UXQ 的核心安全边界必须建立在网络连接实际发生的位置。

单纯在业务代码中检查 URL，不足以构成完整的网络访问控制。

必须同时控制：

- 应用层请求。
- 浏览器网络请求。
- 网络出口。
- DNS 解析。
- 实际目标 IP。
- 本地文件访问。

---

## 3. 安全架构

### 3.1 总体架构

UXQ 采用四层安全架构。

#### 第一层：Execution Authorization

负责确定当前执行任务能够访问什么资源。

包括：

- 任务授权范围。
- Origin 白名单。
- 请求方法策略。
- 私网访问授权。
- WebSocket 授权。
- 重定向策略。
- 下载策略。

#### 第二层：Browser Network Policy

负责在浏览器请求进入网络之前执行应用层验证。

包括：

- URL Validation。
- Origin Validation。
- Request Method Validation。
- Redirect Policy。
- Protocol Validation。
- Request Scope Validation。

#### 第三层：Network Egress Enforcement

负责在真正的网络出口位置强制限制访问范围。

包括：

- Egress Proxy。
- DNS Resolution Policy。
- IP Address Filtering。
- Private Network Isolation。
- Connection Destination Validation。
- Protocol Restrictions。

这是整个架构中不能由普通 URL 拦截替代的强制安全层。

#### 第四层：Artifact and Data Protection

负责保护执行过程中产生和使用的文件及敏感信息。

包括：

- Download Control。
- File System Boundary。
- Artifact Storage。
- Authentication State。
- Secret Management。
- Evidence Redaction。

### 3.2 架构图

```mermaid
flowchart TD
    A[Execution Request] --> B[Authorization Policy]
    B --> C[Browser Adapter]
    C --> D[URL and Request Validation]
    D --> E[Network Egress Gateway]
    E --> F[DNS Resolver]
    F --> G[IP Policy Validation]
    G --> H[Approved Network Connection]
    H --> I[Target Website]
    I --> J[Response Validation]
    J --> K[Browser Processing]
    K --> L[Evidence and Artifact Manager]
```

### 3.3 安全控制点

必须保证：

- 访问授权不是由页面内容决定。
- 页面不能修改自己的访问权限。
- 浏览器不能绕过出口控制直接访问网络。
- DNS 预检查不能替代实际连接目标验证。
- 重定向不能自动继承未验证的目标授权。
- 文件写入不能绕过 Artifact Manager。

### 3.4 纵深防御

任何单一安全措施都不能成为唯一防线。

例如：

Origin 白名单不能替代 IP 限制。

IP 限制不能替代网络出口隔离。

浏览器 Route 拦截不能替代网络层策略。

网络出口策略也不能替代应用层请求审计。

---

## 4. URL 安全验证

### 4.1 基本要求

所有浏览器入口 URL 必须经过统一的 URL Validation。

不允许 CLI、Execution、Browser Adapter 和其他模块分别实现不同的 URL 安全逻辑。

### 4.2 协议限制

默认只允许：

- `http:`
- `https:`

默认禁止：

- `file:`
- `javascript:`
- `data:`
- `ftp:`
- `gopher:`
- `ws:`
- `wss:` 直接作为页面导航 URL。
- 其他非授权协议。

WebSocket 使用独立的协议授权机制。

### 4.3 URL 凭据限制

禁止在 URL 中携带：

- 用户名。
- 密码。
- 认证令牌。
- 其他敏感凭据。

例如：

```text
https://user:password@example.com
```

必须拒绝。

认证信息应使用受控 Authentication State 或 Secret Reference 提供。

### 4.4 URL 规范化

所有 URL 必须使用标准 URL Parser 解析。

规范化过程包括：

1. 协议解析。
2. 主机名解析。
3. IDN 域名规范化。
4. 主机名大小写统一。
5. 默认端口处理。
6. 非默认端口识别。
7. URL 凭据检查。
8. Origin 提取。
9. IP Literal 识别。

禁止通过简单字符串截取方式解析 URL。

### 4.5 Origin 定义

Origin 由以下内容构成：

```text
scheme + hostname + port
```

必须采用解析和规范化后的 Origin 进行精确比较。

禁止使用：

- 字符串包含匹配。
- 未限定边界的后缀匹配。
- 任意通配符。
- 仅检查 hostname 前缀。

例如：

```text
example.com
evil-example.com
example.com.attacker.net
```

不能因为字符串相似而被判定为同一个授权域名。

### 4.6 默认端口

必须采用标准 URL 语义处理默认端口。

例如：

```text
https://example.com
https://example.com:443
```

可以根据规范化 Origin 判断为同一 Origin。

但：

```text
https://example.com:8443
```

必须作为不同 Origin 单独授权。

### 4.7 IP Literal

IP 地址形式的 URL 必须显式处理。

支持格式必须经过标准解析：

- IPv4 Literal。
- IPv6 Literal。

不允许因为 IP 地址形式的 URL 无法进行 DNS 查询，就自动跳过 IP 访问控制。

IP Literal 必须直接进入 IP 地址分类和网络访问策略验证。

### 4.8 URL 安全错误

至少定义：

- URL_INVALID。
- URL_PROTOCOL_DENIED。
- URL_CREDENTIALS_DENIED。
- URL_ORIGIN_DENIED。
- URL_PORT_DENIED。
- URL_IP_LITERAL_DENIED。
- URL_NORMALIZATION_FAILED。

---

## 5. Origin 白名单治理

### 5.1 精确授权

所有外部访问必须符合 Execution Profile 中的 Origin 授权范围。

默认策略：

`DENY_BY_DEFAULT`

未明确声明的 Origin 一律拒绝。

### 5.2 白名单格式

建议采用规范化 Origin：

```json
{
  "allowedOrigins": ["https://example.com", "https://api.example.com:8443"]
}
```

不允许仅通过域名后缀推断子域名授权。

如果需要访问子域名，必须分别声明。

### 5.3 子资源授权

页面访问一个主 Origin，不意味着其所有外部子资源自动获得授权。

例如：

```text
https://example.com
        |
        +-- https://cdn.example.net
        |
        +-- https://api.example.net
        |
        +-- https://fonts.example.org
```

每个目标 Origin 都必须经过访问策略验证。

### 5.4 Path 级授权

对于包含敏感业务接口的网站，可以进一步采用 Path 级授权。

例如：

```text
Origin:
  https://example.com

Allowed Paths:
  /public/*
  /evaluation/*
```

Path 级规则必须建立在 URL 规范化之后。

不能将 Path 级限制当作网络出口 IP 安全控制的替代。

### 5.5 白名单继承

页面跳转和子资源访问不得无限继承原始 URL 的授权。

每次访问必须独立匹配：

- 当前 Origin。
- 当前 Path。
- 当前端口。
- 当前协议。
- 当前网络目的地址。

---

## 6. DNS 解析与 IP 地址安全

### 6.1 基本要求

域名访问必须进行 DNS 解析和目标 IP 验证。

DNS 结果不能直接被认为是可信地址。

### 6.2 地址解析

DNS Resolver 至少应支持：

- A 记录。
- AAAA 记录。

当同一个域名返回多个地址时，必须对全部候选地址进行策略验证。

### 6.3 混合地址拒绝

如果同一个域名同时解析出：

- 公网地址。
- 私有地址。
- 回环地址。
- 其他禁止地址。

默认必须拒绝整个目标域名。

不能只选择其中的公网地址，然后忽略其他不安全地址。

### 6.4 IPv4 地址分类

必须识别并根据安全策略限制：

- 未指定地址。
- 私有地址。
- 回环地址。
- 链路本地地址。
- 运营商级 NAT 地址。
- 组播地址。
- 保留地址。
- 广播地址。
- 文档示例地址。
- 基准测试专用地址。
- 其他特殊用途地址。

### 6.5 IPv6 地址分类

必须识别：

- 未指定地址。
- 回环地址。
- ULA 地址。
- 链路本地地址。
- 组播地址。
- IPv4-Mapped IPv6。
- 特殊用途地址。
- 其他非授权目标地址。

### 6.6 地址分类权威来源

不得长期依赖一份手工维护、无法覆盖全部特殊地址范围的私网 IP 判断函数。

IP 分类必须基于经过验证的地址分类库或权威地址分配信息。

建议参考 IANA IPv4 和 IPv6 Special-Purpose Address Registries。

对于新出现的特殊用途地址范围，策略需要能够受控更新。

### 6.7 DNS 预检查

在浏览器发起连接前：

1. 标准化主机名。
2. 查询所有 A 和 AAAA 记录。
3. 校验解析结果。
4. 校验目标 IP 是否允许。
5. 记录解析结果和策略版本。

DNS 查询失败、结果为空或超时，都不得自动放行。

### 6.8 DNS Rebinding 防护

仅在连接之前调用 DNS Lookup 并不能保证连接时访问的仍然是经过验证的 IP。

可能出现：

```text
First DNS Lookup
       |
       v
203.0.113.10
       |
       v
IP Validation Passed
       |
       v
Second DNS Lookup
       |
       v
127.0.0.1
       |
       v
Unexpected Internal Access
```

这是典型的检查与使用之间的时间差问题。

必须确保实际连接使用的目标地址与经过验证的地址保持一致，或者由可信网络出口代理重新实施目标地址策略。

### 6.9 IP Pinning

对于能够控制连接建立过程的网络客户端，必须采用：

- 已验证 IP 地址。
- 原始 Host Header。
- 正确的 TLS SNI。
- 正常的证书验证。
- 不允许连接阶段再次进行不受控制的 DNS 解析。

如果采用外部代理实现，应由代理负责完成地址解析、校验和连接目标锁定。

### 6.10 默认拒绝未知地址

对无法可靠分类的地址，应默认拒绝。

不得把 IP 解析异常作为绕过网络访问限制的理由。

---

## 7. 私有网络访问控制

### 7.1 基本原则

私有网络默认禁止访问。

必须使用明确的、受范围限制的授权。

### 7.2 私有网络分类

至少包括：

- RFC1918 IPv4 私有网络。
- IPv4 Loopback。
- IPv4 Link-Local。
- IPv6 ULA。
- IPv6 Link-Local。
- IPv6 Loopback。
- 其他特殊用途地址。
- 云平台元数据地址。

### 7.3 禁止访问目标

在没有专门授权和独立隔离策略时，必须禁止访问：

- localhost。
- 127.0.0.0/8。
- 169.254.0.0/16。
- RFC1918 网段。
- IPv6 ::1。
- IPv6 ULA。
- 内部 DNS 服务。
- 云平台元数据端点。
- 宿主机管理接口。
- Docker 或 Kubernetes 管理接口。
- 数据库管理接口。

### 7.4 私网授权

不建议将全局布尔值：

`allowPrivateNetwork = true`

作为长期的私网访问管理模型。

建议改为显式网络授权：

```json
{
  "privateNetworkAccess": {
    "mode": "DENY",
    "grants": []
  }
}
```

确实需要测试内部系统时，使用：

```json
{
  "privateNetworkAccess": {
    "mode": "SCOPED",
    "grants": [
      {
        "origin": "http://192.168.10.20:8080",
        "allowedCidrs": ["192.168.10.20/32"],
        "purpose": "AUTHORIZED_LOCAL_TEST"
      }
    ]
  }
}
```

以上仅是目标配置示意。

生产实现还必须校验：

- 授权来源。
- 授权责任主体。
- 授权时间范围。
- 目标端口。
- 目标服务。
- 授权任务范围。

### 7.5 私网授权限制

即使允许访问私网，也不能自动访问整个局域网。

必须采用：

- 明确 Origin。
- 明确 CIDR。
- 明确端口。
- 明确协议。
- 明确任务范围。

### 7.6 兼容要求

现有 `allowPrivateNetwork` 在迁移期间可以保留为兼容字段。

但必须：

1. 标记为弃用方向。
2. 禁止默认开启。
3. 对旧配置建立显式转换逻辑。
4. 在转换时进行风险提示。
5. 不允许它绕过新的出口访问策略。

---

## 8. 网络出口强制控制

### 8.1 架构要求

UXQ 必须建立独立的 Network Egress Enforcement。

建议架构：

```text
UXQ Application
       |
       v
Browser Process
       |
       v
Restricted Network Environment
       |
       v
Policy Enforcing Egress Proxy
       |
       +------------------+
       |                  |
       v                  v
 DNS Validation      IP Validation
       |                  |
       +--------+---------+
                |
                v
       Approved Destination
```

### 8.2 设计原则

浏览器运行环境不得具备绕过 Egress Gateway 的任意网络访问能力。

所有外部访问必须经过强制安全控制。

### 8.3 网络隔离

建议：

- 为浏览器执行进程建立独立网络空间。
- 限制直接出站连接。
- 禁止未经授权的 UDP。
- 禁止绕过受控 DNS Resolver。
- 禁止直接访问宿主机网络。
- 禁止访问未经授权的网段。
- 禁止访问云元数据服务。

### 8.4 Egress Proxy 职责

Egress Proxy 必须承担：

- Origin 验证。
- Host 验证。
- DNS 解析。
- IP 目标验证。
- 实际连接地址约束。
- 端口访问控制。
- 连接超时控制。
- 访问审计。
- 重定向目标的连接安全校验。

如果代理仅仅转发 HTTP 请求，却没有实现目标 IP 验证和实际连接约束，不能认为已经具备 SSRF 防护。

### 8.5 浏览器与代理一致性

Playwright Browser 和用于 `route.fetch()` 的网络请求通道都必须受到相同的出口策略约束。

不能出现：

- 浏览器页面请求经过代理。
- Playwright Node.js 侧 fetch 不经过代理。
- 某些请求能够直接连接目标 IP。
- 重试或备用连接绕过原有策略。

所有连接路径必须遵循统一安全策略。

### 8.6 本地开发环境

在本地开发模式下，如果无法提供完整 Egress Proxy，可以使用受限网络隔离实现。

但必须明确区分：

- 开发测试安全级别。
- CI 安全级别。
- 生产执行安全级别。

本地测试便利性不能成为生产环境取消出口限制的理由。

---

## 9. HTTP 重定向安全

### 9.1 建立背景

HTTP 重定向是 UXQ 当前需要优先整改的重点。

Playwright 的网络模型将请求和重定向视为一个请求链。普通 Route Handler 不会针对每个内部自动跟随的重定向重新运行。`route.fetch()` 支持 `maxRedirects`，默认值是 20，传入 0 可以禁用自动跟随。详见 Playwright 官方 Route 和 Network 文档。

因此，不能认为入口 URL 通过校验之后，后续重定向目标也必然通过同一套授权检查。

### 9.2 默认策略

默认采用：

`REDIRECT_MODE = DENY`

即：

- 默认不自动跟随 HTTP 重定向。
- 遇到重定向响应时，拒绝当前访问流程。
- 报告明确记录重定向状态和原因。

### 9.3 重定向状态码

必须识别：

- 301 Moved Permanently。
- 302 Found。
- 303 See Other。
- 307 Temporary Redirect。
- 308 Permanent Redirect。

不能仅根据是否为 3xx 就忽略不同方法语义。

### 9.4 允许重定向的条件

只有显式启用：

`VALIDATE_EACH_HOP`

时，才可以允许自动化流程使用经过逐跳授权的重定向。

### 9.5 逐跳验证

每一跳重定向必须重新执行：

1. Location Header 解析。
2. 相对 URL 解析。
3. URL 标准化。
4. 协议校验。
5. Origin 校验。
6. 端口校验。
7. DNS 解析。
8. IP 地址验证。
9. 网络目标授权。
10. 请求方法检查。
11. 凭据传递策略检查。

任何一步失败，必须停止重定向。

### 9.6 重定向链

重定向必须有：

- 最大跳数。
- 最大总耗时。
- 重定向链记录。
- 循环检测。
- 每跳授权记录。

禁止出现无限重定向。

### 9.7 最大跳数

建议初始默认值：

- 默认最大重定向跳数：0。
- 专项授权最大值：5。

高于默认值必须经过配置审查。

最大值最终可以低于该数值，不能仅因为 Playwright 支持更高数值就开放更高权限。

### 9.8 跨 Origin 重定向

跨 Origin 重定向必须重新授权。

例如：

```text
https://site-a.example
          |
          v
https://site-b.example
```

即使 site-a 已经获得授权，也不能推导 site-b 已经获得授权。

### 9.9 协议降级

默认拒绝：

```text
https://example.com
          |
          v
http://example.com
```

除非存在明确的专项测试授权，并且该访问不会影响凭据安全。

### 9.10 重定向中的凭据

跨 Origin 重定向必须执行凭据隔离。

禁止自动向未经授权的新 Origin 发送：

- Authorization Header。
- 用户自定义敏感 Header。
- 认证令牌。
- 私有业务 Cookie。
- 其他敏感凭据。

### 9.11 HTTP 方法处理

重定向时必须根据状态码和 HTTP 语义正确处理请求方法和请求体。

不能简单地把原请求的敏感数据复制到新的目标地址。

尤其需要防止：

- POST 请求跨 Origin 重定向。
- 请求体泄露。
- 认证 Header 泄露。
- 非幂等请求被意外重复执行。

### 9.12 当前实现整改要求

现有实现允许：

```typescript
route.fetch({
  maxRedirects: profile.maxRedirects,
});
```

并允许将 `maxRedirects` 设置为大于零。

由于 Playwright 的 Route Handler 不会自动对该自动跟随链中的每一跳重新执行目标校验，因此：

**当前版本必须禁止将 `maxRedirects > 0` 作为未经额外安全控制的通用配置。**

整改方案：

方案 A：保持所有请求 `maxRedirects = 0`，拒绝重定向。

方案 B：引入能够逐跳实施 URL、DNS、IP 和连接目标授权的专用网络出口代理。

方案 C：建立受控的逐跳请求处理机制，但必须能够证明实际网络连接不会绕过已验证目标地址。

优先推荐方案 A 作为首期修复，方案 B 作为长期架构方向。

不得只通过修改 Route Handler 的注释、增加日志或者限制跳数就认为重定向安全问题已经解决。

---

## 10. HTTP 请求方法与副作用控制

### 10.1 默认只读策略

默认只允许：

- GET。
- HEAD。
- OPTIONS。

### 10.2 禁止的请求方法

默认禁止：

- POST。
- PUT。
- PATCH。
- DELETE。
- TRACE。
- CONNECT。
- 未知或扩展请求方法。

即使某些方法在具体业务场景中不产生副作用，也不能仅凭方法名称自动认为安全。

### 10.3 副作用授权

如果 UXQ 需要执行修改状态的操作，必须显式授权。

例如：

```json
{
  "requestPolicy": {
    "mode": "EXPLICIT_ALLOWLIST",
    "allowedMethods": ["GET", "POST"],
    "allowSideEffects": true
  }
}
```

生产实现中还应支持进一步约束：

- 允许的 Origin。
- 允许的 Path。
- 允许的请求方法。
- 允许的请求范围。
- 任务执行步骤。
- 授权用途。

### 10.4 副作用分类

建议划分：

| 类别              | 行为               |
| ----------------- | ------------------ |
| READ_ONLY         | 读取资源           |
| SESSION_MUTATION  | 修改会话或登录状态 |
| BUSINESS_MUTATION | 修改业务数据       |
| DESTRUCTIVE       | 删除或破坏性操作   |
| ADMINISTRATIVE    | 管理员操作         |

DESTRUCTIVE 和 ADMINISTRATIVE 默认禁止。

### 10.5 任务授权

页面中的 JavaScript 不得通过自行构造请求获得超出原始任务授权范围的网络权限。

所有请求必须受到当前 Execution Policy 约束。

### 10.6 重试保护

对于可能产生副作用的请求：

- 不得默认自动重试。
- 不得因为网络超时就判断服务端没有执行。
- 必须识别幂等性。
- 需要时采用业务幂等键。
- 记录每次请求的执行状态。

---

## 11. WebSocket 与其他网络协议

### 11.1 WebSocket

WebSocket 是独立的网络访问通道，不能仅依赖普通 HTTP Route 规则进行保护。

默认：

`allowWebSocket = false`

### 11.2 WebSocket 授权

需要开启时必须：

1. 使用独立 WebSocket Policy。
2. 显式允许目标主机。
3. 校验目标端口。
4. 使用 WSS 优先。
5. 限制连接数量。
6. 限制消息大小。
7. 限制连接时间。
8. 记录连接和断开事件。

### 11.3 WebSocket 地址

默认只允许：

`wss:`

除非经过明确的本地测试授权，否则禁止不加密的 `ws:`。

### 11.4 WebSocket 与 Origin

必须分别检查：

- WebSocket 目标 Origin。
- 页面 Origin。
- 授权任务。
- 私有网络访问策略。

不能因为页面主 Origin 已经授权，就允许任意 WebSocket 服务连接。

### 11.5 其他网络通道

必须考虑：

- WebRTC。
- UDP。
- WebTransport。
- DNS Prefetch。
- DNS Preconnect。
- Browser Speculative Connections。
- Service Worker。
- 浏览器扩展网络活动。

不属于已授权网络模型的通道必须关闭或通过网络层强制控制。

### 11.6 默认网络协议策略

| 网络能力         | 默认状态           |
| ---------------- | ------------------ |
| HTTP             | 允许，但须经过授权 |
| HTTPS            | 允许，但须经过授权 |
| WebSocket        | 禁止               |
| Secure WebSocket | 禁止，需单独授权   |
| WebRTC UDP       | 禁止               |
| WebTransport     | 禁止               |
| FTP              | 禁止               |
| File Protocol    | 禁止               |
| 未知协议         | 禁止               |

---

## 12. iframe、Popup 与浏览器页面管理

### 12.1 iframe

iframe 导航和资源加载必须受到相同的 Origin 和网络出口策略约束。

不得因为 iframe 来源于已经授权的页面，就自动允许其访问其他 Origin。

### 12.2 跨域 iframe

跨域 iframe 必须独立检查：

- Origin。
- IP 地址。
- 端口。
- 访问方法。
- 网络授权。

### 12.3 Popup

默认：

`allowPopup = false`

如果启用：

- 必须执行新的页面授权。
- 必须继承安全上下文。
- 必须纳入页面数量限制。
- 必须统一处理网络访问。
- 不允许 Popup 创建新的无限浏览器上下文。

### 12.4 最大页面数量

所有页面，包括主页面、Popup 和相关页面，都必须受到 `maxPages` 限制。

### 12.5 页面生命周期

页面关闭、导航、弹窗和新建页面都必须记录相应执行事件。

---

## 13. Service Worker 与缓存安全

### 13.1 Service Worker

当前浏览器执行采用：

`serviceWorkers: 'block'`

该措施应保留。

原因是浏览器上下文的普通网络 Route 并不能拦截 Service Worker 自身处理的所有请求。

### 13.2 Service Worker 授权

如未来需要支持 Service Worker：

必须建立独立授权模式，并验证：

- Worker 注册来源。
- Worker Scope。
- 请求目标。
- 缓存行为。
- 网络出口。
- 生命周期。

不能为了兼容目标页面而默认放开。

### 13.3 HTTP Cache

网络缓存可能影响真实请求行为和安全审计。

必须记录缓存策略。

对于安全验证和网络行为回归测试，建议提供可控的缓存禁用模式。

### 13.4 DNS 缓存

DNS 缓存不能成为绕过地址验证的方式。

实际连接仍然必须使用符合策略的地址。

---

## 14. 下载与文件系统安全

### 14.1 默认禁止下载

默认采用：

`acceptDownloads = false`

### 14.2 下载授权

如果未来允许下载，必须通过专门的 Download Policy。

至少定义：

- 允许的 Origin。
- 允许的文件类型。
- 最大单文件大小。
- 最大总文件大小。
- 下载超时。
- 存储路径。
- 文件命名规则。
- 内容检查要求。

### 14.3 文件路径

下载文件必须统一写入受控 Artifact Directory。

禁止将页面提供的文件名直接用作本地写入路径。

### 14.4 路径安全

必须防止：

- `../` 路径遍历。
- 绝对路径写入。
- 符号链接绕过。
- 文件覆盖。
- 文件名冲突。
- 非授权目录写入。

### 14.5 文件类型

Content-Type 不能作为唯一的文件安全判断依据。

必须根据需要结合：

- 扩展名。
- 文件签名。
- 文件内容。
- 文件大小。
- 下载来源。

### 14.6 文件执行

浏览器下载的任何内容默认只能作为数据或证据处理。

不得自动执行下载文件。

### 14.7 上传与文件选择

浏览器中的文件上传功能必须单独授权。

默认禁止选择任意本地文件。

如果测试需要上传文件，只允许从受控测试 Fixture 目录选择。

---

## 15. TLS 与认证状态安全

### 15.1 TLS

默认要求：

- 正常验证 TLS 证书。
- 不允许忽略证书错误。
- 不允许未授权降级到 HTTP。
- 不允许不受控的代理证书替换。

如果存在内部测试证书，应当采用受控的测试信任配置，而不是关闭全部 TLS 验证。

### 15.2 认证状态

现有 `authStatePath` 支持加载 Playwright Storage State。

该文件可能包含：

- Cookies。
- LocalStorage。
- 身份验证信息。
- 用户会话信息。

因此必须将其视为敏感数据。

### 15.3 认证文件约束

必须：

1. 限制认证文件存储位置。
2. 检查文件格式。
3. 检查文件大小。
4. 防止路径遍历。
5. 防止未经授权的符号链接访问。
6. 限制文件读取权限。
7. 不得将凭据写入普通执行日志。
8. 防止在非授权 Origin 使用认证信息。
9. 关闭浏览器后释放会话资源。

### 15.4 Secret 管理

密码和敏感数据必须通过 Secret Reference 管理。

不能：

- 明文存储在任务定义中。
- 写入执行日志。
- 被截图和 DOM 证据采集。
- 被错误消息完整输出。

### 15.5 认证状态隔离

不同评价任务之间必须默认使用独立 Browser Context。

不能因为共享同一个浏览器进程，就默认允许共享认证状态。

---

## 16. 网络资源限制

### 16.1 基本要求

浏览器网络访问必须具有明确资源配额。

### 16.2 主要控制参数

包括：

- 最大请求数量。
- 最大并发请求数。
- 单请求超时。
- DNS 查询超时。
- 最大响应体大小。
- 最大总网络传输量。
- 最大重定向跳数。
- 最大 WebSocket 连接数。
- 最大下载文件大小。
- 页面总执行时长。

### 16.3 请求数量限制

必须防止恶意页面通过大量脚本和资源请求消耗执行资源。

### 16.4 响应体限制

对于大型响应：

- 必须设置大小上限。
- 必须支持超限中止。
- 不得无上限缓存在内存中。
- 不得因异常大响应导致执行进程耗尽资源。

### 16.5 超时策略

必须支持：

- DNS Timeout。
- Connection Timeout。
- Request Timeout。
- Response Timeout。
- Navigation Timeout。
- Total Execution Timeout。

### 16.6 并发控制

所有请求必须受到执行任务级和系统级并发控制。

单个任务不能通过创建大量请求绕过系统资源限制。

---

## 17. ExecutionProfile 安全配置模型

### 17.1 当前配置问题

现有 ExecutionProfile 已经包含：

- allowedOrigins。
- allowPrivateNetwork。
- allowSideEffects。
- maxPages。
- maxArtifactBytes。
- maxTotalArtifactBytes。
- allowWebSocket。
- maxRedirects。
- allowPopup。

这些配置为建立网络安全策略提供了基础。

但随着安全机制增强，建议将分散的布尔权限逐步统一到 NetworkAccessPolicy。

### 17.2 目标配置模型

建议结构：

```typescript
interface NetworkAccessPolicy {
  mode: 'DENY_BY_DEFAULT';

  allowedOrigins: string[];

  allowedPorts: number[];

  privateNetworkAccess: {
    mode: 'DENY' | 'SCOPED';
    grants: PrivateNetworkGrant[];
  };

  redirectPolicy: {
    mode: 'DENY' | 'VALIDATE_EACH_HOP';

    maxHops: number;
  };

  requestPolicy: {
    defaultMethods: string[];
    allowedMethods: string[];
    allowSideEffects: boolean;
  };

  websocketPolicy: {
    enabled: boolean;
    allowedOrigins: string[];
    maxConnections: number;
  };

  dnsPolicy: {
    validateAllAddresses: boolean;
    rejectMixedAddressResults: boolean;
    pinValidatedDestination: boolean;
  };

  egressPolicy: {
    required: boolean;
    gatewayId?: string;
    denyDirectConnections: boolean;
  };
}
```

### 17.3 PrivateNetworkGrant

```typescript
interface PrivateNetworkGrant {
  origin: string;

  allowedCidrs: string[];

  allowedPorts: number[];

  purpose: string;

  authorizedBy: string;

  expiresAt?: string;
}
```

### 17.4 配置验证

必须检查：

- Origin 合法。
- 端口有效。
- CIDR 合法。
- 访问策略完整。
- 重定向模式合法。
- WebSocket 策略合法。
- 私网授权范围有限。
- 出口网关配置有效。

### 17.5 配置版本兼容

新配置应优先采用 NetworkAccessPolicy。

现有布尔配置通过兼容层进行映射。

不允许出现旧配置和新配置同时生效、但产生不同授权判断的情况。

---

## 18. 网络安全错误体系

### 18.1 URL 错误

- URL_INVALID。
- URL_PROTOCOL_DENIED。
- URL_CREDENTIALS_DENIED。
- URL_ORIGIN_DENIED。
- URL_PORT_DENIED。

### 18.2 DNS 错误

- DNS_RESOLUTION_FAILED。
- DNS_EMPTY_RESULT。
- DNS_TIMEOUT。
- DNS_MIXED_ADDRESS_DENIED。
- DNS_REBINDING_SUSPECTED。
- DNS_DESTINATION_MISMATCH。

### 18.3 IP 错误

- PRIVATE_NETWORK_DENIED。
- LOOPBACK_DENIED。
- LINK_LOCAL_DENIED。
- METADATA_ENDPOINT_DENIED。
- RESERVED_ADDRESS_DENIED。
- UNCLASSIFIED_ADDRESS_DENIED。

### 18.4 Redirect 错误

- REDIRECT_DENIED。
- REDIRECT_LIMIT_EXCEEDED。
- REDIRECT_LOOP_DETECTED。
- REDIRECT_ORIGIN_DENIED。
- REDIRECT_PROTOCOL_DOWNGRADE.
- REDIRECT_IP_DENIED。
- REDIRECT_CREDENTIAL_FORWARD_DENIED。

### 18.5 Request 错误

- REQUEST_METHOD_DENIED。
- SIDE_EFFECT_DENIED。
- REQUEST_TARGET_DENIED。
- REQUEST_TIMEOUT。
- RESPONSE_SIZE_EXCEEDED。

### 18.6 Protocol 错误

- WEBSOCKET_DENIED。
- WEBRTC_DENIED。
- WEBTRANSPORT_DENIED。
- UNSUPPORTED_PROTOCOL。

### 18.7 File 错误

- DOWNLOAD_DENIED。
- DOWNLOAD_SIZE_EXCEEDED。
- FILE_PATH_DENIED。
- FILE_TYPE_DENIED。
- FILE_WRITE_DENIED。
- FILE_UPLOAD_DENIED。

### 18.8 统一错误处理

所有安全拒绝都必须：

1. 生成明确错误代码。
2. 记录对应策略。
3. 记录目标信息。
4. 记录拒绝原因。
5. 不泄露认证凭据。
6. 不静默降级为允许访问。

---

## 19. 安全审计与事件记录

### 19.1 审计目标

任何被允许或被拒绝的外部网络访问，都应具有相应的安全审计记录。

### 19.2 Network Access Event

建议结构：

```typescript
interface NetworkAccessEvent {
  eventId: string;

  evaluationId: string;
  runId: string;
  attemptId: string;

  requestedUrl: string;

  normalizedOrigin: string;

  requestMethod: string;

  resolvedAddresses: string[];

  validatedDestination?: string;

  decision: 'ALLOW' | 'DENY';

  policyId: string;
  policyVersion: string;

  reasonCode?: string;

  redirectDepth: number;

  occurredAt: string;
}
```

### 19.3 审计内容

必须记录：

- 请求发生时间。
- 当前执行任务。
- 请求 URL。
- Origin。
- 请求方法。
- DNS 解析结果。
- 目标 IP。
- 访问判定。
- 授权策略版本。
- 是否属于重定向。
- 重定向跳数。
- 拒绝原因。

### 19.4 敏感数据处理

审计日志不得保存：

- 明文密码。
- Authorization Token。
- Cookie 内容。
- 敏感请求体。
- 用户隐私数据。

URL 中的敏感查询参数必须进行脱敏。

### 19.5 审计完整性

安全审计记录应当：

- 具有唯一 ID。
- 不能被普通执行逻辑静默删除。
- 能够关联 Evaluation 和 Execution。
- 能够用于事后调查。
- 具有明确保留策略。

---

## 20. 运行时安全监控

### 20.1 监控目标

除静态访问授权外，还必须识别异常网络行为。

### 20.2 监控指标

包括：

- 请求总数。
- 被允许请求数量。
- 被拒绝请求数量。
- 重定向次数。
- DNS 查询失败数。
- 私网访问拒绝次数。
- 响应超限次数。
- WebSocket 连接数。
- 下载拒绝次数。
- 网络执行超时次数。

### 20.3 异常模式

以下行为应触发异常告警：

- 高频重定向。
- 大量不同 Origin 请求。
- 大量 DNS 解析失败。
- 反复访问被拒绝 IP。
- 异常 WebSocket 连接。
- 短时间大量请求。
- 多次尝试访问内部资源。

### 20.4 自动阻断

达到安全阈值时，可以终止当前浏览器会话。

终止时必须：

- 阻断新的网络访问。
- 关闭当前页面。
- 关闭浏览器上下文。
- 清理临时资源。
- 保留必要审计记录。
- 生成执行失败或安全阻断状态。

---

## 21. 当前实现审查与整改要求

### 21.1 已有有效能力

当前源码中已经实现：

| 能力                 | 当前状态 |
| -------------------- | -------- |
| HTTP/HTTPS 限制      | 已实现   |
| URL 凭据拒绝         | 已实现   |
| 精确 Origin 白名单   | 已实现   |
| DNS A/AAAA 解析      | 已实现   |
| 私网访问默认拒绝     | 已实现   |
| 副作用请求默认拒绝   | 已实现   |
| 重定向默认禁止       | 已实现   |
| WebSocket 默认关闭   | 已实现   |
| Popup 默认关闭       | 已实现   |
| Service Worker 禁止  | 已实现   |
| 浏览器下载默认禁止   | 已实现   |
| 认证状态文件基础检查 | 已实现   |

这些是现有实现的重要基础，应当保留。

### 21.2 需要优先整改的问题

#### SEC-01：自动重定向绕过 Route 逐跳校验

当前实现调用 `route.fetch()`，允许根据 `profile.maxRedirects` 自动跟随重定向。

Playwright 官方文档明确说明，Route Handler 对请求链的处理和浏览器内部重定向是不同的行为。

整改：

- 首期强制 `maxRedirects = 0`。
- 禁止不受控自动跟随。
- 增加跨 Origin 重定向测试。
- 后续通过安全出口网关实现逐跳授权。

#### SEC-02：DNS 预验证与实际连接缺少强绑定

当前 `assertBrowserUrl()` 使用 DNS Lookup 获取目标 IP 并校验。

但是 DNS 预检查本身不能保证后续连接一定使用相同地址。

整改：

- 增加连接目标绑定。
- 引入受控 Egress Proxy。
- 对浏览器和 `route.fetch()` 使用一致的出口策略。
- 增加 DNS Rebinding 测试。

#### SEC-03：手工 IP 分类规则需要完善

当前 `privateAddress()` 采用代码中的手工网段判断。

需要进一步覆盖 IANA 特殊用途地址、IPv4-Mapped IPv6 和其他边界地址。

整改：

- 使用经过验证的 IP 分类实现。
- 避免长期手工维护不完整的地址列表。
- 增加 IPv4/IPv6 边界测试。

#### SEC-04：全局私网授权粒度不足

`allowPrivateNetwork` 目前属于全局布尔权限。

整改：

- 引入 PrivateNetworkGrant。
- 以 Origin、CIDR、端口和任务范围进行授权。
- 为本地测试保留受控授权能力。
- 禁止通过一个布尔值开放任意私网访问。

#### SEC-05：WebSocket 授权不足

当前 WebSocket 默认关闭，值得保留。

但开启后必须拥有独立目标校验、授权和网络出口控制，不能只将其视为普通 HTTP 请求。

整改：

- 独立 WebSocket Policy。
- 默认仅允许经过授权的 WSS。
- 增加连接目标及数量限制。

#### SEC-06：文件与认证状态安全需要强化

当前已经有 Storage State JSON 格式检查，但还需要完善文件系统访问边界与敏感信息保护。

整改：

- 增加认证文件路径和权限检查。
- 加强 Artifact Directory 隔离。
- 保留下载默认关闭策略。
- 增加认证状态跨任务隔离测试。

### 21.3 整改优先级

| 编号   | 整改内容               | 优先级 |
| ------ | ---------------------- | ------ |
| SEC-01 | 重定向安全修复         | P1     |
| SEC-02 | DNS 与实际连接目标绑定 | P1     |
| SEC-03 | IP 分类完善            | P1     |
| SEC-04 | 私网授权粒度改进       | P1     |
| SEC-05 | WebSocket 独立授权     | P2     |
| SEC-06 | 文件及认证状态保护     | P2     |

以上为本规范形成时对仓库当前公开源码的静态审查结论。进入实施阶段仍须依照 UXQ-IMP-00-02 重新确认当前分支和实际代码状态。

---

## 22. 安全测试规范

### 22.1 URL Validation Tests

必须覆盖：

- HTTP。
- HTTPS。
- File URL。
- JavaScript URL。
- Data URL。
- URL 用户名和密码。
- 非默认端口。
- IPv4 Literal。
- IPv6 Literal。
- IDN 域名。
- 非法 URL。
- 伪造 Origin。

### 22.2 Origin Tests

必须覆盖：

```text
example.com
evil-example.com
example.com.attacker.net
sub.example.com
```

确保授权不会因为字符串相似而发生错误。

### 22.3 IP Address Tests

必须覆盖：

**IPv4：**

- 127.0.0.1。
- 10.0.0.1。
- 172.16.0.1。
- 192.168.1.1。
- 169.254.169.254。
- 100.64.0.1。
- 224.0.0.1。
- 特殊用途及保留地址。

**IPv6：**

- ::1。
- ::。
- fc00::/7。
- fe80::/10。
- IPv4-Mapped IPv6。
- IPv6 Multicast。
- 全球单播。

必须按照实际地址分类标准检查结果，不得仅验证列出的几个常见网段。

### 22.4 DNS Tests

必须覆盖：

- 正常 A 记录。
- 正常 AAAA 记录。
- 多 A 记录。
- 多 AAAA 记录。
- 公网与私网混合结果。
- 空 DNS 响应。
- DNS 查询失败。
- DNS 超时。
- DNS 记录变化。
- DNS Rebinding。
- DNS 与实际连接地址不一致。

### 22.5 Redirect Tests

必须覆盖：

| 测试场景                    | 预期行为       |
| --------------------------- | -------------- |
| 默认重定向                  | 拒绝           |
| 授权 Origin 到授权 Origin   | 逐跳校验后允许 |
| 授权 Origin 到非授权 Origin | 拒绝           |
| 公网到回环地址              | 拒绝           |
| 公网到私有网络              | 拒绝           |
| 多级重定向                  | 按授权跳数执行 |
| 重定向循环                  | 拒绝           |
| HTTPS 到 HTTP               | 默认拒绝       |
| 重定向带敏感凭据            | 阻止未授权传递 |
| 重定向到特殊 IP             | 拒绝           |

### 22.6 HTTP Method Tests

必须覆盖：

- GET。
- HEAD。
- OPTIONS。
- POST。
- PUT。
- PATCH。
- DELETE。
- CONNECT。
- TRACE。
- 未知方法。

### 22.7 Browser Channel Tests

必须覆盖：

- 主页面导航。
- Script。
- CSS。
- Image。
- Font。
- XHR。
- Fetch。
- iframe。
- Popup。
- WebSocket。
- WebRTC。
- Service Worker。
- 下载响应。

### 22.8 文件安全测试

必须覆盖：

- 非授权下载。
- 超大文件下载。
- 文件名路径遍历。
- 符号链接。
- 文件覆盖。
- 非法文件类型。
- 未授权本地文件上传。
- Artifact Directory 越界。

### 22.9 网络资源测试

必须覆盖：

- 大量请求。
- 并发连接。
- DNS 查询耗尽。
- 响应体超限。
- 请求超时。
- 长时间连接。
- WebSocket 消息超限。
- 重定向链耗时超限。

### 22.10 网络边界测试

必须进行真实网络隔离测试，验证：

- 浏览器不能绕过 Egress Gateway。
- 未授权私有网段不能被访问。
- 浏览器 Node.js 侧请求不能绕过网络出口。
- DNS 验证不能在连接时失效。
- 代理故障时默认拒绝，而不是自动直连。

单纯通过 Mock 测试不能替代网络边界验证。

---

## 23. 安全验收标准

### 23.1 URL 安全

所有入口 URL 都必须经过统一验证。

### 23.2 Origin 安全

任何未授权 Origin 都必须被拒绝。

### 23.3 IP 安全

所有网络目标必须根据实际目标地址完成访问授权。

### 23.4 SSRF 安全

通过真实网络环境验证，禁止利用页面、重定向和 DNS 变化访问未授权网络。

### 23.5 重定向安全

默认拒绝重定向。

如启用逐跳跟随，则所有跳转必须通过完整的授权检查。

### 23.6 网络出口安全

浏览器必须无法绕过出口网络策略。

### 23.7 文件安全

下载和本地文件访问必须受到明确限制。

### 23.8 认证安全

敏感凭据不得通过未授权 Origin、日志或证据文件泄露。

### 23.9 资源安全

所有关键网络资源必须受到配额控制。

### 23.10 审计安全

所有重要访问允许和拒绝操作都必须具有可追溯记录。

---

## 24. 实施分阶段计划

### Phase 1：核心网络安全修复

交付：

- 默认重定向禁止。
- 自动跟随重定向策略修正。
- IP 地址分类完善。
- DNS 安全测试。
- WebSocket 默认拒绝确认。
- 真实网络边界测试。

完成标准：

不存在已知的重定向和 DNS 预检查绕过路径。

### Phase 2：网络访问控制增强

交付：

- NetworkAccessPolicy。
- PrivateNetworkGrant。
- 请求方法精细授权。
- WebSocket Policy。
- 端口和 Path 限制。
- 浏览器与 Node 请求统一出口。

完成标准：

所有浏览器网络请求都有统一、可验证的授权策略。

### Phase 3：网络出口隔离

交付：

- Egress Proxy。
- DNS/IP 绑定。
- 网络命名空间或等效隔离。
- 出站访问强制控制。
- 代理失效安全策略。

完成标准：

即使应用层校验出现遗漏，浏览器仍无法访问未授权网络。

### Phase 4：完整安全治理

交付：

- 安全审计。
- 下载与文件系统治理。
- 认证状态保护。
- 运行时异常监控。
- SSRF 专项测试套件。
- 安全回归门禁。

完成标准：

建立可持续运行的 Browser Network Security Governance。

---

## 25. 最终规范要求

UXQ 浏览器网络安全必须遵守：

1. 默认拒绝未授权网络访问。
2. URL 必须经过标准化解析。
3. Origin 必须采用精确授权。
4. DNS 解析结果必须进行完整地址分类。
5. 混合公网和私网解析结果默认拒绝。
6. DNS 预检查不能替代实际连接目标验证。
7. 私网访问必须采用精细化授权。
8. 自动重定向默认禁止。
9. 允许重定向时必须逐跳授权。
10. 跨 Origin 重定向必须重新验证凭据传递。
11. 默认禁止有副作用的请求。
12. WebSocket 必须拥有独立访问策略。
13. 浏览器不能绕过 Egress Gateway。
14. Service Worker 默认禁止。
15. 下载和本地文件访问默认禁止。
16. 认证状态必须隔离和保护。
17. 网络资源必须受到配额限制。
18. 所有关键网络访问必须可以审计。
19. 安全测试必须包含真实网络隔离验证。
20. 代理或安全策略失效时必须默认拒绝。

### 最终目标

建立一个具有统一授权、DNS/IP 验证、逐跳重定向控制、网络出口隔离和完整审计能力的浏览器执行安全体系。

使 UXQ 不仅能够正确执行真实浏览器评价任务，还能够保证浏览器不会因为目标页面的内容、跳转或网络行为而访问未经授权的资源。

**最终目标：让 UXQ Browser Execution 成为一个受严格网络边界约束、可审计、可验证、默认安全的浏览器执行环境。**

---

## 26. 参考资料

1. [Playwright Route API](https://playwright.dev/docs/api/class-route)：Route、route.fetch 和 maxRedirects 的行为定义。
2. [Playwright Network](https://playwright.dev/docs/network)：请求、重定向和网络拦截模型。
3. [Playwright BrowserContext](https://playwright.dev/docs/api/class-browsercontext)：浏览器上下文、Route 和 Service Worker 网络行为。
4. [OWASP Server Side Request Forgery Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)：SSRF、DNS Rebinding 和目标地址验证。
5. [IANA IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry/iana-ipv4-special-registry.xhtml)：IPv4 特殊用途地址分类。
6. [IANA IPv6 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv6-special-registry/iana-ipv6-special-registry.xhtml)：IPv6 特殊用途地址分类。
7. [RFC 9110 HTTP Semantics](https://www.rfc-editor.org/rfc/rfc9110)：HTTP 请求方法及重定向语义。

---

**文档结束**
