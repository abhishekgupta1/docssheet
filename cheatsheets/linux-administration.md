---
title: "Linux Administration Cheat Sheet"
description: "A beginner-to-advanced reference for Linux administration — grep, sed, permissions, processes, disk, SSH and cron, networking, and environment variables."
level: beginner
tags: [linux, sre, cheat-sheet]
hide_table_of_contents: true
image: /img/social/linux-administration.png
---

# Linux administration cheatsheet

Learn Linux administration step by step, from searching files to managing
services and scheduled jobs. Each section has three parts:

- **In short** — the idea in one sentence.
- **Example** — commands with a comment on what each line does.
- **Try it** — a tiny exercise to check you understood.

Want the longer story behind a topic? The [complete guide](/docs/sre-skills/linux-administration/linux-administration-guide)
covers the filesystem hierarchy, package management, and shell scripting in more depth.

<a class="topic-crosslink" href="/docs/sre-skills/linux-administration/linux-administration-guide">📖 Full guide: Linux Administration →</a>

<LevelBadge level="beginner" />

:::tip How to use this page
Go through **Part 1** in order in a terminal. Move to **Part 2** when you
manage permissions, processes, and disks on a real machine, and read
**Common mistakes** before you run `kill` or `chmod` on a server. Use
**Part 3** for remote access, scheduled jobs, network checks, and
environment variables.

:::

## Contents {#contents}

**[Part 1 — Beginner](#part-1)**:
[What Linux administration is](#what-is-linux-admin) ·
[grep](#grep) ·
[sed](#sed)

**[Part 2 — Core](#part-2)**:
[Permissions](#permissions) ·
[Process management](#processes) ·
[Disk & storage](#disk) ·
[Common mistakes](#gotchas)

**[Part 3 — Advanced](#part-3)**:
[SSH & cron](#ssh-cron) ·
[Networking from the OS side](#networking) ·
[Environment variables](#env-vars)

## Part 1 — Beginner {#part-1}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 1. What Linux administration is {#what-is-linux-admin}

**In short:** it is the day-to-day work of searching logs, setting access,
running services, and checking the machine's health from the command line.
The cards below follow that work: searching text (`grep`, `sed`), controlling
access (permissions), running programs (processes), checking space (disk),
and reaching other machines (SSH, cron, network).

**Try it:** open a terminal and run `echo $HOME` to see your home directory.

</div>

<div class="cheat-card">

#### 2. grep {#grep}

**In short:** `grep` finds lines that match a pattern.

```bash
grep -rn "TODO" src/                    # search a folder recursively, show line numbers
grep -riE "error|fail|panic" app.log    # case-insensitive, match any of three words
grep -v "^#" config.conf                # invert: strip comment lines
grep -c "ERROR" app.log                 # count matching lines
grep -A3 -B1 "Exception" app.log        # show 3 lines after and 1 before each match
grep -oP '(?<=user=)\w+' access.log     # print only the text after "user="
```

**Try it:** count how many lines contain `ERROR` in any log file.

</div>

<div class="cheat-card">

#### 3. sed {#sed}

**In short:** `sed` edits text as it streams through, such as replacing or deleting lines.

```bash
sed 's/foo/bar/g' file            # replace every foo with bar and print the result
sed -i.bak 's/foo/bar/g' file     # in-place with backup
sed -n '10,20p' file              # print only lines 10 to 20
sed '/^$/d' file                  # delete blank lines
sed -n '/START/,/END/p' file      # print from a START line to an END line
```

**Try it:** copy a file, replace one word in it with `-i.bak`, and compare it with the `.bak` file.

</div>

</div>

## Part 2 — Core {#part-2}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 4. Permissions {#permissions}

**In short:** each file has read, write, and execute rights for its owner, its
group, and everyone else.

```bash
chmod 755 script.sh        # owner rwx, group and others r-x
chmod u+x script.sh        # add execute for the owner only
chown user:group file      # change the owner and group
```

`r=4 w=2 x=1` per owner/group/other. `755` = rwxr-xr-x.

**Try it:** work out the number for rw-r--r--. (Answer: 644.)

</div>

<div class="cheat-card">

#### 5. Process management {#processes}

**In short:** list processes, stop them, and manage services with `systemctl`.

```bash
ps aux --sort=-%cpu | head    # top processes by CPU
kill -15 PID                  # graceful
kill -9 PID                   # force
systemctl status nginx        # is the service running?
systemctl restart nginx       # restart the service
journalctl -u nginx -f        # follow the service's logs
```

**Try it:** find the top CPU process on your machine.

</div>

<div class="cheat-card">

#### 6. Disk & storage {#disk}

**In short:** check free space, find what uses it, and see which process has files open.

```bash
df -h                    # free space per filesystem, human-readable
du -sh */ | sort -h      # size of each folder here, smallest to largest
lsof +D /path            # processes with files open under /path
```

**Try it:** find the largest folder in your home directory.

</div>

<div class="cheat-card">

#### 7. Common mistakes {#gotchas}

**In short:** these are the points on the cards above that are easiest to get wrong.

| Mistake | Better choice |
|---|---|
| Reaching for `kill -9` first | Try `kill -15` first. It is the graceful option, and `-9` forces the stop. |
| Misreading `chmod 755` | Digits are `r=4 w=2 x=1` for owner, group, other. `755` is rwxr-xr-x. |
| Editing a file in place with `sed -i` and no backup | Use `sed -i.bak` to keep a backup copy. |
| Setting a variable in the wrong file | `.bashrc`/`.zshrc` are for interactive shells and `/etc/environment` is system-wide. |

</div>

</div>

## Part 3 — Advanced {#part-3}

<div class="cheat-sheet cheat-sheet--sre cheat-sheet--stack">

<div class="cheat-card">

#### 8. SSH & cron {#ssh-cron}

**In short:** SSH logs you in to another machine, and cron runs jobs on a schedule.

```bash
ssh -i key.pem user@host            # log in with a key file
scp file.txt user@host:/path/       # copy a file to the remote machine
crontab -e                          # edit your scheduled jobs
# m h dom mon dow  command
0 2 * * * /opt/backup.sh            # run the backup at 02:00 every day
```

**Try it:** write the cron line that runs a script at 02:00 every day.

</div>

<div class="cheat-card">

#### 9. Networking from the OS side {#networking}

**In short:** check sockets, addresses, and response time without leaving the machine.

```bash
ss -tulpn                                                    # listening sockets and their processes
ip addr                                                      # this machine's IP addresses
curl -o /dev/null -s -w "%{time_total}\n" https://example.com   # total request time in seconds
```

**Try it:** run `ss -tulpn` and find which process listens on port 22 or 80.

</div>

<div class="cheat-card">

#### 10. Environment variables {#env-vars}

**In short:** environment variables pass settings to programs, and you set them
with `export`.

```bash
export PATH="$PATH:/opt/tool/bin"    # add a folder to the command search path
echo $HOME                           # print one variable
env | grep MY_VAR                    # list variables and filter by name
```

`.bashrc`/`.zshrc` for interactive shells, `/etc/environment` for system-wide.
For interview questions, see the [complete guide](/docs/sre-skills/linux-administration/linux-administration-guide).

**Try it:** export `MY_VAR=hello` and find it with `env | grep MY_VAR`.

</div>

</div>
