---
title: "Terraform Cheat Sheet"
description: "A beginner-to-advanced reference for Terraform — core workflow, HCL syntax, state, modules, workspaces, and drift."
level: intermediate
tags: [terraform, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/terraform.png
---

# Terraform cheatsheet

Learn Terraform step by step, from your first plan and apply to managing state,
modules, and drift. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — code with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/terraform/terraform-guide)
walks through state internals, modules, and a full AWS worked example.

<a class="topic-crosslink" href="/docs/sre-skills/terraform/terraform-guide">📖 Full guide: Terraform →</a>

<LevelBadge level="intermediate" />

:::tip How to use this page
Go through **Part 1** in order and run the commands in a scratch folder. Move
to **Part 2** when you share state with a team or reuse code across
environments, and read **Common mistakes** before your first shared apply.
Use **Part 3** for workspaces and drift.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Terraform is](#what-is-terraform) ·
[Core workflow](#workflow) ·
[Safer apply](#safer-apply) ·
[HCL basics](#hcl)

**[Part 2 — Core](#part-2)**:
[State](#state) ·
[Modules](#modules) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[Workspaces vs directory-per-env](#workspaces) ·
[Drift & import](#drift)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Terraform is {#what-is-terraform}

**In short:** Terraform lets you describe infrastructure in code, then creates
and changes it to match.

You write configuration files, Terraform compares them with its **state** (what
it believes exists), and it shows a plan of the changes before it makes any.

```text
Config files (.tf)  →  plan (diff against state)  →  apply (change real infra)
```

**Try it:** name the command that shows what would change without changing
anything. (Answer: `terraform plan`.)

</div>

<div class="cheat-card">

#### 2. Core workflow {#workflow}

**In short:** run init, plan, apply, and destroy, and read the plan before you apply.

```bash
terraform init            # download providers/modules, init backend
terraform plan            # read-only diff: what would change
terraform apply           # execute the plan
terraform destroy         # tear down everything in state
```

Always read the plan before applying. It is the primary safety mechanism.

**Try it:** in an empty folder, run `terraform init` and read what it prints.

</div>

<div class="cheat-card">

#### 3. Safer apply {#safer-apply}

**In short:** save the plan to a file and apply that file, so only reviewed
changes run.

```bash
terraform fmt -recursive      # format all .tf files
terraform validate            # check the config is valid
terraform plan -out=tfplan    # save the plan to a file
terraform apply tfplan        # applies exactly what was reviewed
```

**Try it:** save a plan to `tfplan` and apply it.

</div>

<div class="cheat-card">

#### 4. HCL basics {#hcl}

**In short:** HCL describes resources, variables, and outputs in blocks.

```hcl
resource "aws_instance" "web" {      # a resource: type "aws_instance", name "web"
  ami           = "ami-123456"       # the machine image
  instance_type = "t3.micro"         # the size
  tags = { Name = "web" }            # key-value tags
}
variable "region" { default = "us-east-1" }                      # an input with a default
output "public_ip" { value = aws_instance.web.public_ip }        # print a value after apply
```

**Try it:** add a second variable and use it in a resource.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 5. State {#state}

**In short:** state records which real resources Terraform manages, and you
can inspect and edit it with the `state` commands.

```bash
terraform state list                       # list every resource in state
terraform state show aws_instance.web      # show one resource's details
terraform state mv <old> <new>             # rename or move a resource in state
terraform import aws_instance.web i-0123456   # bring an existing resource into state
```

Remote state (S3 + DynamoDB lock, or Terraform Cloud) is mandatory for team use.

**Try it:** run `terraform state list` after an apply and find your resource.

</div>

<div class="cheat-card">

#### 6. Modules {#modules}

**In short:** a module is a reusable set of resources that you call with inputs.

```hcl
module "vpc" {
  source = "./modules/vpc"     # where the module code lives
  cidr   = "10.0.0.0/16"       # an input the module defines
}
```

Modules are the unit of reuse. Pin versions for remote modules to avoid
surprise drift on `init`.

**Try it:** move one resource into a local module and call it.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** most Terraform incidents come from the same few habits.

| Mistake | Why it hurts |
|---|---|
| No remote state / no locking | Concurrent applies corrupt state. |
| Hardcoded values instead of variables | No reuse across envs. |
| `-target` used habitually instead of for genuine emergencies | Applies part of the config and hides problems. |
| Secrets committed in `.tf` files instead of a secrets manager | Secrets leak through the repository. |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 8. Workspaces vs directory-per-env {#workspaces}

**In short:** workspaces reuse one config with separate state, while
directory-per-env isolates the config completely.

```bash
terraform workspace new staging       # create a workspace named staging
terraform workspace select staging    # switch to it
```

Workspaces share the same config with different state. Directory-per-env
gives full config isolation. Most teams prefer directory-per-env at scale.

**Try it:** create a workspace, then switch back to `default`.

</div>

<div class="cheat-card">

#### 9. Drift & import {#drift}

**In short:** drift is when real infrastructure changes outside Terraform, and
you can detect it with a refresh-only plan.

```bash
terraform plan -refresh-only      # detect drift without changing config
terraform import <resource> <id>  # adopt an existing resource into state
```

Detect drift regularly. Import existing resources rather than recreating them.
For state internals, see the [complete guide](/docs/sre-skills/terraform/terraform-guide).

**Try it:** change a tag in the cloud console, then run the refresh-only plan.

</div>

</div>
