# Reporting a security problem

Where Lives Stand is a static site that keeps nothing about its readers
([privacy notice](https://wherelivesstand.com/privacy)). If you find a way to change what it shows, to make it load
or send something it should not, or to get round one of its protections, please tell us privately before telling
anyone else.

## How to report

Email admin@wherelivesstand.com. Say what you found, where, and how to see it. Please do not open a public issue or
pull request for it.

The site says the same at
[`/.well-known/security.txt`](https://wherelivesstand.com/.well-known/security.txt).

## What happens next

- We acknowledge a report within 5 working days.
- We tell you what we found and what we will do, and tell you when it is fixed.
- We will not take legal action against anyone who reports a problem in good faith, looks only as far as is needed
  to show it, and gives us reasonable time to fix it before making it public.

There is no bug bounty: the charity that runs the site has no money for one. We are glad to thank you by name in
the change that fixes the problem, if you would like that.

## What counts

- A way to make the site show or send something it should not: script injection, a way past the content security
  policy, or a request to another site that the privacy notice does not describe.
- A way to change the figures or the pages without a change to this repository.
- A secret (a key, a token, a password) in this repository or its history.

A wrong figure is not a security problem: the [Corrections page](https://wherelivesstand.com/corrections) is the
place for it.

## For maintainers

- `public/.well-known/security.txt` is the file the site serves. Its `Expires` is a year ahead; renew it each year,
  in a pull request. The charity's nightly family check warns 60 days before it runs out, and `npm run test:build`
  fails once it has.
- `public/_headers` holds the security headers Cloudflare sends with every page.
- CI's "secrets" job scans the repository and its history with gitleaks, and the tests for email addresses that
  could be a real person's (`scripts/check_fixtures.py`).
