---
title: "AWS Cheat Sheet"
description: "A beginner-to-advanced reference for AWS — compute, S3, VPC, IAM, RDS/DynamoDB, high availability, CLI essentials, and cost."
level: intermediate
tags: [aws, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/aws.png
---

# AWS cheatsheet

Learn AWS step by step, from picking a compute service to designing a highly
available setup and keeping costs down. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code or a table with a note on what each line means.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/aws/aws-guide)
walks through it in more depth, including the shared responsibility model,
architecture patterns, and exam-style gotchas.

<a class="topic-crosslink" href="/docs/sre-skills/aws/aws-guide">📖 Full guide: AWS →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
Go through **Part 1** in order to learn the core building blocks. Move to
**Part 2** when you need to wire them together with networking, IAM, and
databases, and read **Common mistakes** before an interview or review. Use
**Part 3** for high availability, the CLI, and cost. Run the CLI examples
yourself instead of only reading them.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What AWS is](#what-is-aws) ·
[Core compute](#compute) ·
[S3 storage classes](#s3-classes)

**[Part 2 — Core](#part-2)**:
[VPC basics](#vpc) ·
[IAM essentials](#iam) ·
[RDS vs DynamoDB](#databases) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[High availability](#ha) ·
[AWS CLI essentials](#cli) ·
[Assuming roles](#assume-role) ·
[Cost optimization](#cost)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What AWS is {#what-is-aws}

**In short:** AWS is a cloud platform where you rent compute, storage,
networking, and databases as services instead of running your own hardware.
The sections below cover the services you meet first:

```text
Compute   → EC2, Lambda, ECS, EKS
Storage   → S3
Network   → VPC
Access    → IAM
Databases → RDS, DynamoDB
```

The [complete guide](/docs/sre-skills/aws/aws-guide) also explains the shared
responsibility model: what AWS secures and what you must secure yourself.

**Try it:** list the five groups above from memory, then name one service in each.

</div>

<div class="cheat-card">

#### 2. Core compute {#compute}

**In short:** pick the compute service by how much control you need and how long
your code runs.

| Service | Use for |
|---|---|
| EC2 | full-control VMs |
| Lambda | event-driven, short-lived functions |
| ECS | containers, AWS-native orchestration |
| EKS | containers, managed Kubernetes |

**Try it:** choose a service for each case: a legacy app that needs full OS
control, a function that runs when a file is uploaded, and a containerised
service on managed Kubernetes. (Answer: EC2, Lambda, EKS.)

</div>

<div class="cheat-card">

#### 3. S3 storage classes {#s3-classes}

**In short:** S3 has several storage classes. Colder classes cost less but take
longer to retrieve.

```text
Standard              → frequent access
Standard-IA           → infrequent, ms retrieval
Glacier Instant       → archive, ms retrieval
Glacier Flexible      → archive, minutes-hours
Glacier Deep Archive  → archive, ~12h, cheapest
```

**Try it:** pick a class for logs you read once a year and must get back in
milliseconds. (Answer: Glacier Instant.)

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 4. VPC basics {#vpc}

**In short:** a VPC is your private network. Subnets live in an AZ, and route
tables decide whether a subnet is public or private.

```text
VPC → Subnets (per AZ) → Route Tables
Public subnet:  route 0.0.0.0/0 → Internet Gateway
Private subnet: route 0.0.0.0/0 → NAT Gateway
```

- **Security Groups:** stateful, allow-only, instance-level.
- **NACLs:** stateless, allow and deny, subnet-level.

**Try it:** say which route makes a subnet public, and which kind of rule
(Security Group or NACL) can deny traffic. (Answer: the Internet Gateway route; NACLs.)

</div>

<div class="cheat-card">

#### 5. IAM essentials {#iam}

**In short:** IAM policies state who may do what on which resource.

```json
{
  "Effect": "Allow",
  "Action": ["s3:GetObject"],
  "Resource": "arn:aws:s3:::my-bucket/*"
}
```

Least privilege: start from zero, add only what is used. A trust policy says
who can assume the role. A permission policy says what the role can do.

**Try it:** write a statement that allows `s3:PutObject` on one bucket.

</div>

<div class="cheat-card">

#### 6. RDS vs DynamoDB {#databases}

**In short:** use RDS for relational data with joins and transactions, and
DynamoDB for high-throughput, simple access patterns.

| | RDS | DynamoDB |
|---|---|---|
| Model | relational | key-value/document |
| Scaling | vertical (+ read replicas) | horizontal, near-infinite |
| Best for | joins, transactions | high-throughput, simple access patterns |

**Try it:** choose a database for an orders system that needs joins and
transactions. (Answer: RDS.)

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** these facts are the usual exam and interview traps.

| Gotcha | What to remember |
|---|---|
| Security Group vs NACL changes | Security Group changes are instant. NACL rule order matters, because rules are evaluated in order. |
| S3 bucket names | They are globally unique across all AWS accounts. |
| Lambda cold starts | Mitigate with provisioned concurrency for latency-sensitive paths. |
| IAM policy evaluation | An explicit Deny always wins over Allow. |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 8. High availability {#ha}

**In short:** put a load balancer in front of an Auto Scaling Group that spans
several AZs.

```text
ALB/NLB → Auto Scaling Group → EC2 (Multi-AZ)
```

- **Multi-AZ:** automatic failover within a region.
- **Multi-Region:** disaster recovery, higher RTO, needs active data replication.

**Try it:** explain which option you would use to survive the loss of one AZ.
(Answer: Multi-AZ.)

</div>

<div class="cheat-card">

#### 9. AWS CLI essentials {#cli}

**In short:** the CLI lets you inspect and change AWS from a terminal.

```bash
aws configure                      # set access key + secret + region
aws sts get-caller-identity        # who am I
aws s3 ls s3://my-bucket           # list objects in a bucket
aws ec2 describe-instances \
  --query 'Reservations[].Instances[].InstanceId'   # print only the instance IDs
aws sso login --profile my-sso     # sign in with a single sign-on profile
```

**Try it:** run `aws sts get-caller-identity` and read which account and user you are.

</div>

<div class="cheat-card">

#### 10. Assuming roles {#assume-role}

**In short:** assuming a role gives you temporary access to another role's permissions.

```bash
aws sts assume-role \
  --role-arn arn:aws:iam::123456789012:role/Deploy \
  --role-session-name deploy-session    # name this session so it is easy to trace
```

`~/.aws/config` (profiles, region) and `~/.aws/credentials` (keys) are two
files with two purposes.

**Try it:** say which file holds your access keys. (Answer: `~/.aws/credentials`.)

</div>

<div class="cheat-card">

#### 11. Cost optimization {#cost}

**In short:** match what you pay for to what you actually use.

- Right-size EC2/RDS instances against actual utilization.
- Reserved/Savings Plans for steady-state workloads; Spot for interruptible.
- S3 lifecycle rules to auto-tier cold data to Glacier.
- Delete unattached EBS volumes and idle load balancers.

For worked examples and interview questions, see the [complete guide](/docs/sre-skills/aws/aws-guide).

**Try it:** list the unattached volumes or idle load balancers in one account.

</div>

</div>
