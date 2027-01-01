//! Dependency-free checker for relative Markdown links in AttoXP docs.
//! For every tracked `.md` file it checks that each relative link points to a
//! tracked file or directory, and that each `#anchor` is a heading there. Names
//! are compared with Git's list and not with the disk, so a link whose case is
//! wrong fails on macOS too.
//!
//! Evidence class: links inside this repository only. Links to other sites are
//! counted as EXTERNAL_UNVERIFIED and never opened: many point to private
//! repositories that CI cannot read, and a network error must not fail a build.
//!
//! Reads inline links, images, `[name]: target` definitions and quoted
//! `href`/`src` attributes. Ignores fenced code and code spans. A link whose
//! target is on the line after its `](` is not read.
//!
//! rustc --edition=2021 --test tools/docs_link_guard.rs -o link_tests
//! rustc --edition=2021 tools/docs_link_guard.rs -o links && ./links --all
use std::collections::{BTreeMap, BTreeSet};
use std::env;
use std::fs;
use std::io::Read;
use std::process::{Command, ExitCode};

const MAX_MD_BYTES: usize = 1024 * 1024;

/// The document's lines with fenced code and code spans blanked out. `keep_spans`
/// leaves the text of code spans, which is part of a heading's anchor.
fn prose_lines(text: &str, keep_spans: bool) -> Vec<String> {
    let mut fence: Option<(char, usize)> = None;
    let mut lines = Vec::new();
    for line in text.lines() {
        let start = line.trim_start();
        let mark = start.chars().next().filter(|c| matches!(c, '`' | '~'));
        let run = mark.map_or(0, |m| start.chars().take_while(|c| *c == m).count());
        let rest = &start[run..];
        match fence {
            Some((open, size)) => {
                if mark == Some(open) && run >= size && rest.trim().is_empty() {
                    fence = None;
                }
                lines.push(String::new());
            }
            None if run >= 3 && !(mark == Some('`') && rest.contains('`')) => {
                fence = mark.map(|m| (m, run));
                lines.push(String::new());
            }
            None if keep_spans => lines.push(line.to_owned()),
            None => lines.push(without_code_spans(line)),
        }
    }
    lines
}

fn without_code_spans(line: &str) -> String {
    let mut out = String::new();
    let mut rest = line;
    while let Some(at) = rest.find('`') {
        let run = rest[at..].bytes().take_while(|b| *b == b'`').count();
        let after = &rest[at + run..];
        out.push_str(&rest[..at]);
        match closing_run(after, run) {
            Some(end) => rest = &after[end + run..],
            None => {
                out.push_str(&rest[at..at + run]);
                rest = after;
            }
        }
    }
    out + rest
}

/// Where a run of exactly `size` backticks starts.
fn closing_run(text: &str, size: usize) -> Option<usize> {
    let bytes = text.as_bytes();
    let mut at = 0;
    while at < bytes.len() {
        let run = bytes[at..].iter().take_while(|b| **b == b'`').count();
        if run == size {
            return Some(at);
        }
        at += run.max(1);
    }
    None
}

/// The target at the start of `text`, which ends at a space or at the `)` that
/// closes the link.
fn destination(text: &str) -> &str {
    let text = text.trim_start();
    if let Some(inner) = text.strip_prefix('<') {
        return inner.find('>').map_or(inner, |end| &inner[..end]);
    }
    let mut depth = 0usize;
    for (at, c) in text.char_indices() {
        match c {
            '(' => depth += 1,
            ')' if depth == 0 => return &text[..at],
            ')' => depth -= 1,
            c if c.is_whitespace() => return &text[..at],
            _ => {}
        }
    }
    text
}

/// Every link target with its line number.
fn link_targets(text: &str) -> Vec<(usize, String)> {
    let mut targets = Vec::new();
    for (index, line) in prose_lines(text, false).iter().enumerate() {
        let mut add = |target: &str| targets.push((index + 1, target.to_owned()));
        for (at, _) in line.match_indices("](") {
            let after = &line[at + 2..];
            if !after.trim().is_empty() {
                add(destination(after));
            }
        }
        if let Some(definition) = line.trim_start().strip_prefix('[') {
            if let Some((name, target)) = definition.split_once("]:") {
                if !name.starts_with('^') && !name.contains(']') && !target.trim().is_empty() {
                    add(destination(target));
                }
            }
        }
        for attribute in ["href=\"", "src=\""] {
            for (at, _) in line.match_indices(attribute) {
                let after = &line[at + attribute.len()..];
                add(after.find('"').map_or(after, |end| &after[..end]));
            }
        }
    }
    targets
}

/// The text a reader sees for `[text](target)`.
fn without_link_targets(text: &str) -> String {
    let mut out = String::new();
    let mut rest = text;
    while let Some(at) = rest.find("](") {
        out.push_str(&rest[..at]);
        let after = &rest[at + 2..];
        let end = destination(after).len();
        rest = after[end..].find(')').map_or("", |close| &after[end + close + 1..]);
    }
    out + rest
}

/// The anchor GitHub gives a heading, before it numbers repeated ones.
fn slug(heading: &str) -> String {
    without_link_targets(heading)
        .trim()
        .chars()
        .flat_map(char::to_lowercase)
        .filter_map(|c| match c {
            ' ' => Some('-'),
            '-' | '_' => Some(c),
            c if c.is_alphanumeric() => Some(c),
            _ => None,
        })
        .collect()
}

fn anchors(text: &str) -> BTreeSet<String> {
    let mut seen: BTreeMap<String, usize> = BTreeMap::new();
    let mut found = BTreeSet::new();
    let lines = prose_lines(text, true);
    for (index, line) in lines.iter().enumerate() {
        for attribute in ["id=\"", "name=\""] {
            for (at, _) in line.match_indices(attribute) {
                let after = &line[at + attribute.len()..];
                found.extend(after.find('"').map(|end| after[..end].to_owned()));
            }
        }
        let Some(title) = heading(line, lines.get(index + 1)) else {
            continue;
        };
        let base = slug(title);
        let count = seen.entry(base.clone()).or_insert(0);
        found.insert(if *count == 0 { base } else { format!("{base}-{count}") });
        *count += 1;
    }
    found
}

/// The title if `line` is a heading: `## Title`, or a line underlined with `=` or `-`.
fn heading<'a>(line: &'a str, next: Option<&String>) -> Option<&'a str> {
    let line = line.trim();
    let level = line.bytes().take_while(|b| *b == b'#').count();
    if (1..=6).contains(&level) {
        let title = &line[level..];
        if title.is_empty() || title.starts_with([' ', '\t']) {
            let title = title.trim();
            let open = title.trim_end_matches('#');
            let closed = open.len() < title.len() && (open.is_empty() || open.ends_with(' '));
            return Some(if closed { open.trim_end() } else { title });
        }
    }
    let under = next?.trim();
    let underlined = !under.is_empty()
        && (under.bytes().all(|b| b == b'=') || under.bytes().all(|b| b == b'-'));
    (underlined && !line.is_empty() && !line.starts_with(['|', '>', '-', '#'])).then_some(line)
}

fn is_external(target: &str) -> bool {
    target.starts_with("//")
        || target.split_once(':').is_some_and(|(scheme, _)| {
            scheme.starts_with(|c: char| c.is_ascii_alphabetic())
                && scheme.bytes().all(|b| b.is_ascii_alphanumeric() || b"+-.".contains(&b))
        })
}

fn percent_decoded(text: &str) -> Option<String> {
    let mut bytes = Vec::new();
    let mut rest = text.as_bytes();
    while let Some((first, after)) = rest.split_first() {
        if *first == b'%' {
            let digits = after.get(..2).filter(|d| d.iter().all(u8::is_ascii_hexdigit))?;
            bytes.push(u8::from_str_radix(std::str::from_utf8(digits).ok()?, 16).ok()?);
            rest = &after[2..];
        } else {
            bytes.push(*first);
            rest = after;
        }
    }
    String::from_utf8(bytes).ok()
}

/// The path from the repository's root, or None if it leaves the repository.
fn resolve(from: &str, target: &str) -> Option<String> {
    let mut parts: Vec<&str> = Vec::new();
    if !target.starts_with('/') {
        parts.extend(from.split('/'));
        parts.pop();
    }
    for part in target.split('/') {
        match part {
            "" | "." => {}
            ".." => {
                parts.pop()?;
            }
            part => parts.push(part),
        }
    }
    Some(parts.join("/"))
}

fn is_markdown(path: &str) -> bool {
    path.rsplit_once('.').is_some_and(|(_, ext)| ext.eq_ignore_ascii_case("md"))
}

/// What is wrong with a relative link, if anything. `documents` has the anchors of
/// every tracked Markdown file.
fn problem(
    from: &str,
    target: &str,
    tracked: &BTreeSet<String>,
    documents: &BTreeMap<String, BTreeSet<String>>,
) -> Option<String> {
    let (path, anchor) = match target.split_once('#') {
        Some((path, anchor)) => (path, Some(anchor)),
        None => (target, None),
    };
    let path = path.split_once('?').map_or(path, |(path, _)| path);
    if path.is_empty() && anchor.is_none() {
        return Some("has no target".into());
    }
    let Some(path) = percent_decoded(path) else {
        return Some("has a bad % escape".into());
    };
    let file = if path.is_empty() {
        from.to_owned()
    } else {
        match resolve(from, &path) {
            Some(file) => file,
            None => return Some("leaves the repository".into()),
        }
    };
    if !tracked.contains(&file) {
        let inside = format!("{file}/");
        let directory = file.is_empty() || tracked.iter().any(|t| t.starts_with(&inside));
        return match (directory, anchor) {
            (true, None) => None,
            (true, Some(_)) => Some("has an anchor on a directory".into()),
            (false, _) => Some(format!("points to {file}, which is not a tracked file")),
        };
    }
    let anchor = anchor?;
    let Some(anchor) = percent_decoded(anchor) else {
        return Some("has a bad % escape".into());
    };
    if let Some(known) = documents.get(&file) {
        return (!known.contains(&anchor)).then(|| format!("{file} has no heading #{anchor}"));
    }
    /* A source file has line anchors: #L10 or #L10-L20. */
    let lines = anchor.split('-').all(|part| {
        part.strip_prefix('L')
            .is_some_and(|n| !n.is_empty() && n.bytes().all(|b| b.is_ascii_digit()))
    });
    (!lines).then(|| format!("{file} is not Markdown and has no #{anchor}"))
}

fn tracked_paths() -> Result<BTreeSet<String>, String> {
    let output = Command::new("git")
        .args(["ls-files", "-z", "--cached"])
        .output()
        .map_err(|e| format!("cannot list tracked Git sources: {e}"))?;
    if !output.status.success() {
        return Err("git ls-files failed; no trusted checkout".into());
    }
    let list = String::from_utf8(output.stdout).map_err(|_| "a tracked path is not UTF-8")?;
    Ok(list.split('\0').filter(|p| !p.is_empty()).map(str::to_owned).collect())
}

fn read_document(path: &str) -> Result<String, String> {
    let file = fs::File::open(path).map_err(|e| format!("{path}: cannot open: {e}"))?;
    let mut text = String::new();
    file.take((MAX_MD_BYTES + 1) as u64)
        .read_to_string(&mut text)
        .map_err(|e| format!("{path}: cannot read: {e}"))?;
    if text.len() > MAX_MD_BYTES {
        return Err(format!("{path}: Markdown source exceeds 1 MiB"));
    }
    Ok(text)
}

/// Checks every link and returns the report line, or every problem.
fn check(tracked: &BTreeSet<String>, texts: &BTreeMap<String, String>) -> Result<String, Vec<String>> {
    let documents = texts.iter().map(|(p, t)| (p.clone(), anchors(t))).collect();
    let (mut relative, mut external) = (0usize, 0usize);
    let mut problems = Vec::new();
    for (path, text) in texts {
        for (line, target) in link_targets(text) {
            if is_external(&target) {
                external += 1;
                continue;
            }
            relative += 1;
            if let Some(why) = problem(path, &target, tracked, &documents) {
                problems.push(format!("{path}:{line}: link ({target}) {why}"));
            }
        }
    }
    if problems.is_empty() {
        Ok(format!(
            "{} Markdown sources, {relative} relative links resolved, EXTERNAL_UNVERIFIED={external}",
            texts.len()
        ))
    } else {
        Err(problems)
    }
}

fn run_all() -> Result<String, Vec<String>> {
    let tracked = tracked_paths().map_err(|e| vec![e])?;
    let mut texts = BTreeMap::new();
    for path in tracked.iter().filter(|p| is_markdown(p)) {
        texts.insert(path.clone(), read_document(path).map_err(|e| vec![e])?);
    }
    if texts.is_empty() {
        return Err(vec!["no tracked Markdown sources found".into()]);
    }
    check(&tracked, &texts)
}

fn main() -> ExitCode {
    let arguments: Vec<String> = env::args().skip(1).collect();
    if arguments != ["--all"] {
        eprintln!("usage: docs_link_guard --all");
        return ExitCode::FAILURE;
    }
    match run_all() {
        Ok(report) => {
            println!("docs_link_guard: {report}");
            ExitCode::SUCCESS
        }
        Err(problems) => {
            for problem in &problems {
                eprintln!("docs_link_guard: {problem}");
            }
            ExitCode::FAILURE
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Checks `text` as docs/A.md, next to a few other tracked files.
    fn run(text: &str) -> Result<String, Vec<String>> {
        let other = "# Other\n\n## Two words\n\n## Two words\n\n## `code` & [a link](Other.md)!\n";
        let texts = BTreeMap::from([
            ("docs/A.md".to_owned(), text.to_owned()),
            ("docs/Other.md".to_owned(), other.to_owned()),
        ]);
        let mut tracked: BTreeSet<String> = texts.keys().cloned().collect();
        tracked.extend(["README.md", "src/main.rs", "docs/a (1).md"].map(str::to_owned));
        check(&tracked, &texts)
    }

    fn admits(text: &str) {
        assert!(run(text).is_ok(), "{text:?}: {:?}", run(text));
    }

    fn denies(text: &str, why: &str) {
        let problems = run(text).expect_err(text);
        assert!(problems.len() == 1 && problems[0].contains(why), "{text:?}: {problems:?}");
    }

    #[test]
    fn resolves_files_and_directories() {
        for target in ["Other.md", "./Other.md", "../README.md", "/README.md", "../src", "../src/", ".."] {
            admits(&format!("[a]({target})"));
        }
        admits("![picture](../src/main.rs \"a title\") and [b](<a (1).md>) and [c](a%20(1).md)");
    }

    #[test]
    fn denies_missing_targets() {
        denies("[a](Gone.md)", "docs/Gone.md, which is not a tracked file");
        denies("[a](../docs)[b](../sr)", "points to sr");
        denies("[a](../../README.md)", "leaves the repository");
        denies("[a]()", "has no target");
        denies("[a](%zz.md)", "bad % escape");
    }

    #[test]
    fn compares_case() {
        denies("[a](other.md)", "docs/other.md, which is not a tracked file");
    }

    #[test]
    fn reports_the_line_of_every_problem() {
        let problems = run("# A\n\n[a](Gone.md) [b](Lost.md)\n").unwrap_err();
        assert_eq!(problems.len(), 2);
        assert!(problems.iter().all(|p| p.starts_with("docs/A.md:3: ")), "{problems:?}");
    }

    #[test]
    fn checks_anchors() {
        admits("# Here we are\n\n[a](#here-we-are) [b](Other.md#two-words) [c](Other.md#two-words-1)\n");
        admits("[a](Other.md#code--a-link)");
        denies("[a](Other.md#two-words-2)", "docs/Other.md has no heading #two-words-2");
        denies("# Here\n\n[a](#there)\n", "docs/A.md has no heading #there");
        denies("[a](../src#x)", "anchor on a directory");
    }

    #[test]
    fn source_files_have_line_anchors() {
        admits("[a](../src/main.rs#L10) [b](../src/main.rs#L10-L20)");
        denies("[a](../src/main.rs#main)", "is not Markdown");
    }

    #[test]
    fn knows_every_kind_of_heading() {
        let text = "Title\n=====\n\nPart\n---\n\n## Closed ##\n\n## C#\n\n<a id=\"by-hand\"></a>\n\n#no\n";
        let expected = ["by-hand", "c", "closed", "part", "title"].map(str::to_owned);
        assert_eq!(anchors(text), BTreeSet::from(expected));
    }

    #[test]
    fn a_table_is_not_a_heading() {
        assert!(anchors("| a | b |\n| --- | --- |\n").is_empty());
    }

    #[test]
    fn ignores_code() {
        admits("```md\n[a](Gone.md)\n```\n\n~~~~\n~~~\n[a](Gone.md)\n~~~~\n\n`[a](Gone.md)` ``[a](`Gone.md)``\n");
        denies("```\ncode\n```\n[a](Gone.md)\n", "docs/A.md:4:");
        denies("`code` [a](Gone.md) `code`", "docs/Gone.md");
        denies("```\n# Here\n```\n[a](#here)\n", "no heading #here");
    }

    #[test]
    fn a_code_span_in_a_link_is_still_a_link() {
        denies("[`code`](Gone.md)", "docs/Gone.md");
    }

    #[test]
    fn reads_definitions_and_attributes() {
        denies("[a]: Gone.md", "docs/Gone.md");
        denies("<img src=\"gone.png\">", "docs/gone.png");
        denies("<a href=\"Gone.md\">a</a>", "docs/Gone.md");
        admits("[^1]: a footnote");
    }

    #[test]
    fn counts_other_sites_without_checking_them() {
        let report = run("[a](https://example.invalid/x) [b](mailto:a@b.invalid) [c](Other.md)").unwrap();
        assert!(report.contains("EXTERNAL_UNVERIFIED=2"), "{report}");
    }
}
