---
marp: true
theme: dealblocker
paginate: false
size: 16:9
html: true
---


<!-- NOTE: Cover. Logo only. The narrator names the product and the category. -->

<div class="slide logo-slide">
  <div class="cover-lockup"><img src="assets/logos/dealblocker-icon.svg" alt="DealBlocker Radar"><span class="wm">DealBlocker <span>Radar</span></span></div>
</div>

---

<!-- NOTE: Thesis. Legal already answered, but the deal still waits. -->

<div class="slide">
  <h1 class="thesis">Legal already answered.<br>The deal still <span class="accent">waits</span>.</h1>
  <p class="sub">Closed tickets hold the answer. Stalled approvals never see it.</p>
</div>

---

<!-- NOTE: The concrete scene. MOBL-61 answered the EU data-retention exception last month; MOBL-67 is waiting on it now. -->

<div class="slide">
  <h1 class="statement">One question,<br>asked <span class="accent">twice</span>.</h1>
  <p class="statement-sub">MOBL-61 answered the EU data-retention exception last month. MOBL-67 is waiting on it now.</p>
</div>

---

<!-- NOTE: Four failures. The stall loop the radar breaks. -->

<div class="slide">
  <div class="fail-grid">
    <div class="fail-item">Repeat questions</div>
    <div class="fail-item">Fresh investigations</div>
    <div class="fail-item">Stalled approvals</div>
    <div class="fail-item">Pinged approvers</div>
  </div>
</div>

---

<!-- NOTE: Logo reprise. A beat before the solution. -->

<div class="slide logo-slide">
  <div class="cover-lockup"><img src="assets/logos/dealblocker-icon.svg" alt="DealBlocker Radar"><span class="wm">DealBlocker <span>Radar</span></span></div>
</div>

---

<!-- NOTE: Technical. One serverless Forge app. Deterministic scoring; Rovo drafts; a human sends. -->

<div class="slide">
  <div class="eq">
    <div class="eq-terms">
      <span class="eq-term">Stalled request</span>
      <span class="eq-op">+</span>
      <span class="eq-term">closed tickets</span>
      <span class="eq-op">+</span>
      <span class="eq-term">policy</span>
    </div>
    <div class="eq-result"><span class="op">=</span>ranked precedent.</div>
  </div>
</div>

---

<!-- NOTE: Solution. The Precedent and Stall Card on the ticket turns closed tickets and policy into ranked precedent. -->

<div class="slide">
  <div class="start-grid">
    <div class="start-copy">
      <h2 class="start-title">START HERE: MOBL-67</h2>
      <div class="start-lines">
        <p class="start-line"><strong>Stalled — waiting on approver.</strong></p>
        <p class="start-line">5 ranked precedents. Top match MOBL-61.</p>
        <p class="start-line">Score 9 · 44% keyword overlap · approver JC Santos.</p>
      </div>
    </div>
    <div class="shot-frame"><img src="assets/img/db-panel.png" alt="DealBlocker Radar Precedent and Stall Card on MOBL-67"></div>
  </div>
</div>

---

<!-- NOTE: How it works. Four surfaces: Read, Score, Draft, Send. -->

<div class="slide">
  <div class="how-arch">
    <div class="how-col">
      <div class="how-top">Read</div>
      <p class="how-bottom">Jira, JSM, and Confluence, every call as the user.</p>
    </div>
    <div class="how-col">
      <div class="how-top">Score</div>
      <p class="how-bottom">Stall and precedent from request type, labels, overlap, and policy. Zero LLM.</p>
    </div>
    <div class="how-col">
      <div class="how-top">Draft</div>
      <p class="how-bottom">Rovo writes an Advisory Handoff Brief from those results.</p>
    </div>
    <div class="how-col">
      <div class="how-top">Send</div>
      <p class="how-bottom">A human reviews and sends it. Similar is not identical.</p>
    </div>
  </div>
</div>

---

<!-- NOTE: Agent positioning. Precedent and Handoff Agent with the precedent-handoff skill. Advisory, never identical. -->

<div class="slide center">
  <h2 class="agent-title">Rovo drafts the brief. A human sends it.</h2>
  <div class="shot-frame agent-shot"><img src="assets/img/db-agent.png" alt="Precedent and Handoff Agent answering in Rovo Chat for MOBL-67"></div>
</div>

---

<!-- NOTE: Stats and proposed impact. MOBL-61 is the top match; the rest are below it. -->

<div class="slide">
  <h1 class="statement">5 precedents, ranked.<br>44% <span class="accent">keyword overlap</span>.</h1>
  <p class="statement-sub">MOBL-67 → MOBL-61 · deterministic score 9 · stalled approvals start from a ranked answer instead of a blank search.</p>
</div>

---

<!-- NOTE: Closing. Callback to the opening line. -->

<div class="slide center">
  <h1 class="close-line">Legal already answered.<br>Now the deal <span class="accent">moves</span>.</h1>
  <p class="close-tag">Surface precedent. Unblock deals.</p>
</div>

---

<!-- NOTE: Logo close. Thank you. -->

<div class="slide logo-slide">
  <div class="cover-lockup"><img src="assets/logos/dealblocker-icon.svg" alt="DealBlocker Radar"><span class="wm">DealBlocker <span>Radar</span></span></div>
</div>
