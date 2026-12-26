# Furanoo · Infrastructure and developer tools

[Open the portfolio](https://furanoo.github.io/) or try a case below. I built these teaching models to show where I let software act and where I stop for a human decision.

| Scenario | What to try | What to look for |
| --- | --- | --- |
| [Agent approval](https://furanoo.github.io/#approval) | Compare **Deny**, **Approve** and **No decision**. | Only approval calls the in-memory writer. |
| [Support triage](https://furanoo.github.io/#triage) | Switch from a matching log to a version mismatch. | A known symptom alone is not enough to recommend a fix. |
| [Directory sync](https://furanoo.github.io/#demo) | Select **Retry**, then **Invalid**. | An up-to-date target needs no change. An invalid target blocks both plans. |
| [Cloud VM](https://furanoo.github.io/#restart) | Replay an interruption, then select **Off hours**. | Two events produce one simulated start request. The shutdown schedule takes priority. |
| [Home lab](https://furanoo.github.io/#guest) | Change a Linux service to one that needs its own kernel. | The choice changes from an LXC container to a VM. |
| [Monitoring](https://furanoo.github.io/#sample) | Compare **Empty** with **No sample**. | A measured zero is different from an unknown queue length. |

## Run locally

Open `index.html` in a browser or serve this directory on localhost. No build step, package install or API key is required.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Use Node.js 22 or newer for the tests:

```sh
node --test test/*.test.cjs
```

## How it works

- [Decision logic](assets/policy.js) has no DOM dependencies. The tests inject simple counters instead of calling a writer or cloud API.
- [Browser examples](assets/workbench.js) contain the English and Russian scenarios, fictional inputs and UI behavior.
- [Tests](test/policy.test.cjs) cover both expected changes and deliberately skipped actions.

No example contacts live infrastructure or runs a model. The examples are simplified demonstrations, not copies of production scripts. Duplicate detection in the VM example lasts for one simulated run only. The site stores just the selected language locally.

The illustrations are generated artwork, not photos of real systems. Work Sans and Onest are served locally; their font licenses are included in [the stylesheet](assets/site.css).
