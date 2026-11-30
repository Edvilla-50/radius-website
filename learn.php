<?php

session_start();

if (!isset($_SESSION['userId'])) {
 header("Location: login.php");
 exit;
}

?>
<!DOCTYPE html>
<html lang="en">

<head>

 <meta charset="UTF-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">

 <link rel="icon" type="image/png" href="/image/appstore.png?v=2">

 <title>Build Your Radius Profile · Radius Learn</title>

 <script src="https://cdn.tailwindcss.com"></script>

 <style>

 html { scroll-behavior: smooth; }

 .code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }

 textarea.code { tab-size: 2; resize: vertical; }

 .prose-lite p { margin: 0 0 0.6rem; }

 .prose-lite code, .inline-code {
 background: #0f172a;
 color: #86efac;
 padding: 1px 6px;
 border-radius: 4px;
 font-size: 0.85em;
 }

 .steps li {
 display: flex;
 gap: 12px;
 margin-bottom: 14px;
 font-size: 14px;
 color: #d1d5db;
 }

 .num {
 flex: 0 0 28px;
 height: 28px;
 border-radius: 50%;
 background: #22c55e;
 color: #052e16;
 font-weight: 700;
 font-size: 13px;
 display: flex;
 align-items: center;
 justify-content: center;
 }

 details > summary { cursor: pointer; }

 details[open] > summary { color: #4ade80; }

 </style>

</head>

<body class="bg-gray-900 text-gray-100">

<header class="sticky top-0 z-40 bg-gray-800 border-b border-gray-700">

 <div class="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">

 <h1 class="text-lg font-bold text-green-400">Radius Learn</h1>

 <div class="flex items-center gap-3">

 <a href="https://youtu.be/w6TYxcs5Qdo?si=rM8UvxIeybZT2U1F"
 target="_blank"
 rel="noopener"
 class="inline-flex items-center justify-center px-3 py-1 bg-blue-600 rounded hover:bg-blue-500 text-sm font-semibold">
 Watch the video
 </a>

 <a href="dashboard.php" onclick="returnToBuilder(event)"
 class="px-3 py-1 bg-green-500 rounded hover:bg-green-400 text-sm font-semibold text-gray-900">
 Back to builder
 </a>

 </div>

 </div>

</header>

<div class="max-w-6xl mx-auto px-4 py-8 md:grid md:grid-cols-[230px_1fr] md:gap-10">

 <aside class="md:sticky md:top-20 self-start mb-6 md:mb-0">

 <!-- phone / tablet jump menu -->
 <div class="md:hidden">
 <label for="jump" class="block text-xs uppercase tracking-wide text-gray-500 mb-1">Jump to</label>
 <select id="jump"
 class="w-full bg-gray-800 border border-gray-700 text-gray-200 text-sm rounded-lg px-3 py-2 outline-none">
 </select>
 </div>

 <!-- desktop sidebar -->
 <nav class="hidden md:block text-sm">

 <div class="bg-gray-800 border border-gray-700 rounded-xl p-3 mb-4">
 <div class="flex justify-between text-xs text-gray-400 mb-1">
 <span>Your progress</span>
 <span class="progress-label"></span>
 </div>
 <div class="h-2 bg-gray-700 rounded-full overflow-hidden">
 <div class="progress-fill h-2 bg-green-500 rounded-full" style="width:0%"></div>
 </div>
 </div>

 <a href="#start" class="block px-3 py-1.5 rounded hover:bg-gray-800 text-gray-300 font-semibold">Start here</a>

 <a href="#basics" class="block px-3 py-1.5 rounded hover:bg-gray-800 text-gray-300 font-semibold">HTML basics</a>
 <div id="navLessons-basics" class="mb-1"></div>

 <a href="#advanced" class="block px-3 py-1.5 rounded hover:bg-gray-800 text-gray-300 font-semibold">CSS and advanced layouts</a>
 <div id="navLessons-advanced" class="mb-1"></div>

 <a href="#widgets" class="block px-3 py-1.5 rounded hover:bg-gray-800 text-gray-300 font-semibold">Widgets</a>
 <div id="navLessons-widgets" class="mb-1"></div>

 <a href="#placement" class="block px-3 py-1.5 rounded hover:bg-gray-800 text-gray-300 font-semibold">Where widgets go</a>
 <a href="#challenge" class="block px-3 py-1.5 rounded hover:bg-gray-800 text-gray-300 font-semibold">Build challenge</a>
 <a href="#starter" class="block px-3 py-1.5 rounded hover:bg-gray-800 text-gray-300 font-semibold">Starter template</a>
 <a href="#help" class="block px-3 py-1.5 rounded hover:bg-gray-800 text-gray-300 font-semibold">Troubleshooting</a>

 </nav>

 </aside>

 <main class="space-y-14 min-w-0">

 <!-- START HERE -->
 <section id="start" class="scroll-mt-24 bg-gray-800 border border-gray-700 rounded-2xl p-6 md:p-8">

 <p class="text-green-400 text-sm font-semibold mb-2">Welcome</p>

 <h2 class="text-3xl md:text-4xl font-extrabold text-white mb-3">Make your Radius profile yours</h2>

 <p class="text-gray-300 mb-6 max-w-2xl">
 Your profile is one web page, and you build it with HTML. You don't need any experience.
 The builder shows every change live, so you can try things and see what happens.
 </p>

 <div class="grid sm:grid-cols-3 gap-3 mb-6">

 <div class="bg-gray-900 border border-gray-700 rounded-xl p-4">
 <div class="num mb-2">1</div>
 <h3 class="font-semibold text-white mb-1">Edit on the left</h3>
 <p class="text-sm text-gray-400">Type or paste HTML into the editor.</p>
 </div>

 <div class="bg-gray-900 border border-gray-700 rounded-xl p-4">
 <div class="num mb-2">2</div>
 <h3 class="font-semibold text-white mb-1">Watch the preview</h3>
 <p class="text-sm text-gray-400">The right side shows your page as you type.</p>
 </div>

 <div class="bg-gray-900 border border-gray-700 rounded-xl p-4">
 <div class="num mb-2">3</div>
 <h3 class="font-semibold text-white mb-1">Save Profile</h3>
 <p class="text-sm text-gray-400">Nothing goes live until you press the green button.</p>
 </div>

 </div>

 <div class="mb-6 max-w-md">
 <div class="flex justify-between text-xs text-gray-400 mb-1">
 <span>Your progress</span>
 <span class="progress-label"></span>
 </div>
 <div class="h-2 bg-gray-700 rounded-full overflow-hidden">
 <div class="progress-fill h-2 bg-green-500 rounded-full" style="width:0%"></div>
 </div>
 </div>

 <a href="#skeleton"
 class="inline-block px-5 py-2.5 bg-green-500 hover:bg-green-400 text-gray-900 font-bold rounded-lg">
 Start with lesson 1 →
 </a>

 </section>

 <!-- HTML BASICS -->
 <section id="basics" class="scroll-mt-24">

 <h2 class="text-2xl font-bold text-white mb-1">HTML basics</h2>

 <p class="text-gray-400 mb-5">
 Six short lessons introduce the building blocks of a profile. Change the code in each practice box
 and the result updates next to it. These isolated previews do not change your real profile; scripts
 and form submissions are blocked inside the practice boxes.
 </p>

 <div class="grid sm:grid-cols-3 gap-3 mb-6">

 <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <div class="text-sm font-bold text-green-400 mb-1">Tag</div>
 <p class="text-sm text-gray-400">A label in angle brackets that tells the page what something is, like <code class="inline-code">&lt;p&gt;</code>.</p>
 </div>

 <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <div class="text-sm font-bold text-green-400 mb-1">Attribute</div>
 <p class="text-sm text-gray-400">Extra info inside a tag, like <code class="inline-code">href="..."</code> on a link.</p>
 </div>

 <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <div class="text-sm font-bold text-green-400 mb-1">Style</div>
 <p class="text-sm text-gray-400">Rules for how something looks: colors, size, spacing. Written inside <code class="inline-code">style="..."</code>.</p>
 </div>

 </div>

 <div id="lessons-basics" class="space-y-6"></div>

 </section>

 <!-- CSS AND ADVANCED LAYOUTS -->
 <section id="advanced" class="scroll-mt-24">
 <h2 class="text-2xl font-bold text-white mb-1">CSS and advanced layouts</h2>
 <p class="text-gray-400 mb-5">Learn to organize styles, create visual themes, build profile sections, and make your page work on phones as well as desktops.</p>
 <div class="grid sm:grid-cols-3 gap-3 mb-6">
 <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <div class="text-sm font-bold text-green-400 mb-1">HTML</div>
 <p class="text-sm text-gray-400">The content and structure of your page.</p>
 </div>
 <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <div class="text-sm font-bold text-green-400 mb-1">CSS</div>
 <p class="text-sm text-gray-400">The colors, spacing, typography, and layout.</p>
 </div>
 <div class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <div class="text-sm font-bold text-green-400 mb-1">Responsive design</div>
 <p class="text-sm text-gray-400">Rules that help your profile adapt to different screen sizes.</p>
 </div>
 </div>
 <div id="lessons-advanced" class="space-y-6"></div>
 </section>

 <!-- WIDGETS -->
 <section id="widgets" class="scroll-mt-24">

 <h2 class="text-2xl font-bold text-white mb-1">Widgets</h2>

 <p class="text-gray-400 mb-6">
 A widget is a ready-made block you add with one click. It shows live info, like your
 latest song or the games you've been playing, and keeps itself up to date, so you never
 have to edit it again.
 </p>

 <div class="flex flex-wrap gap-2 mb-4" id="widgetTabs">
 <button type="button" data-tab="steam"
 class="tab px-4 py-2 rounded-lg text-sm font-semibold bg-gray-700 text-gray-300"> Steam</button>
 <button type="button" data-tab="apple"
 class="tab px-4 py-2 rounded-lg text-sm font-semibold bg-gray-700 text-gray-300"> Apple Music</button>
 <button type="button" data-tab="spotify"
 class="tab px-4 py-2 rounded-lg text-sm font-semibold bg-gray-700 text-gray-300"> Spotify</button>
 </div>

 <!-- STEAM -->
 <div id="tab-steam" class="tab-panel bg-gray-800 border border-gray-700 rounded-2xl p-5 md:p-6">

 <div class="grid md:grid-cols-2 gap-8">

 <div>
 <h3 class="text-lg font-bold text-white mb-1">Show your Steam games</h3>
 <p class="text-sm text-gray-400 mb-4">Your most recent games and how long you played them.</p>

 <ol class="steps list-none p-0">
 <li><span class="num">1</span><div>Click <b> Add Steam Games</b> in the builder.</div></li>
 <li><span class="num">2</span><div>Paste your Steam profile link or ID and press <b>Link Steam</b>.</div></li>
 <li><span class="num">3</span><div>Click inside your code where you want it, then press <b>Insert Steam widget at cursor</b>.</div></li>
 </ol>

 <p class="text-xs uppercase tracking-wide text-gray-500 mb-1">Good to know</p>
 <ul class="list-disc list-inside text-sm text-gray-400 space-y-1">
 <li>Your Steam profile and game details must be <b>public</b>.</li>
 <li>It lists games from the past 2 weeks.</li>
 <li>To stop sharing, press <b>Unlink Steam</b> in the same window.</li>
 </ul>
 </div>

 <div>
 <p class="text-xs uppercase tracking-wide text-gray-500 mb-2">What it looks like (example data)</p>

 <div style="background:#1a1a2e;border:1px solid #2d2d4e;border-radius:12px;padding:10px 14px;max-width:320px;font-family:sans-serif;">
 <div style="color:#94a3b8;font-size:11px;letter-spacing:.05em;text-transform:uppercase;">Recently played on Steam</div>

 <div style="display:flex;align-items:center;gap:10px;margin-top:8px;">
 <div style="width:72px;height:34px;border-radius:4px;background:linear-gradient(135deg,#1b2838,#2a475e);"></div>
 <div style="overflow:hidden;flex:1;">
 <div style="color:#e2e8f0;font-size:13px;font-weight:600;">Counter-Strike 2</div>
 <div style="color:#94a3b8;font-size:12px;">6.4 hrs past 2 weeks</div>
 </div>
 </div>

 <div style="display:flex;align-items:center;gap:10px;margin-top:8px;">
 <div style="width:72px;height:34px;border-radius:4px;background:linear-gradient(135deg,#3a1c2f,#7a2e4d);"></div>
 <div style="overflow:hidden;flex:1;">
 <div style="color:#e2e8f0;font-size:13px;font-weight:600;">Hades</div>
 <div style="color:#94a3b8;font-size:12px;">2.1 hrs past 2 weeks</div>
 </div>
 </div>
 </div>
 </div>

 </div>

 </div>

 <!-- APPLE MUSIC -->
 <div id="tab-apple" class="tab-panel hidden bg-gray-800 border border-gray-700 rounded-2xl p-5 md:p-6">

 <div class="grid md:grid-cols-2 gap-8">

 <div>
 <h3 class="text-lg font-bold text-white mb-1">Show your latest Apple Music song</h3>
 <p class="text-sm text-gray-400 mb-4">The last song you played, with its album art.</p>

 <ol class="steps list-none p-0">
 <li><span class="num">1</span><div>Click <b> Add Apple Music</b> in the builder.</div></li>
 <li><span class="num">2</span><div>Press <b>Connect Apple Music</b> and sign in with your Apple ID.</div></li>
 <li><span class="num">3</span><div>Click inside your code where you want it, then press <b>Insert Recently Played widget at cursor</b>.</div></li>
 </ol>

 <p class="text-xs uppercase tracking-wide text-gray-500 mb-1">Good to know</p>
 <ul class="list-disc list-inside text-sm text-gray-400 space-y-1">
 <li>A button appears when the song has a short preview.</li>
 <li>It refreshes about every 30 seconds.</li>
 <li>To stop sharing, press <b>Disconnect Apple Music</b>.</li>
 </ul>
 </div>

 <div>
 <p class="text-xs uppercase tracking-wide text-gray-500 mb-2">What it looks like (example data)</p>

 <div style="display:flex;align-items:center;gap:10px;background:#1a1a2e;border:1px solid #2d2d4e;border-radius:12px;padding:10px 14px;max-width:320px;font-family:sans-serif;">
 <div style="width:44px;height:44px;border-radius:6px;background:linear-gradient(135deg,#ec4899,#9d174d);"></div>
 <div style="overflow:hidden;flex:1;">
 <div style="color:#e2e8f0;font-size:13px;font-weight:600;">Song name</div>
 <div style="color:#94a3b8;font-size:12px;">Artist name</div>
 </div>
 <div style="background:#4ade80;border-radius:50%;width:32px;height:32px;display:flex;align-items:center;justify-content:center;color:#0f172a;font-size:12px;"></div>
 </div>
 </div>

 </div>

 </div>

 <!-- SPOTIFY -->
 <div id="tab-spotify" class="tab-panel hidden bg-gray-800 border border-gray-700 rounded-2xl p-5 md:p-6">

 <div class="grid md:grid-cols-2 gap-8">

 <div>
 <h3 class="text-lg font-bold text-white mb-1">Show your latest Spotify song</h3>
 <p class="text-sm text-gray-400 mb-4">Your latest song, its art, and an "Open in Spotify" link.</p>

 <ol class="steps list-none p-0">
 <li><span class="num">1</span><div>Click <b> Add Spotify</b> in the builder.</div></li>
 <li><span class="num">2</span><div>Press <b>Connect Spotify</b>. A small window opens: sign in and approve.</div></li>
 <li><span class="num">3</span><div>Click inside your code where you want it, then press <b>Insert Spotify widget at cursor</b>.</div></li>
 </ol>

 <p class="text-xs uppercase tracking-wide text-gray-500 mb-1">Good to know</p>
 <ul class="list-disc list-inside text-sm text-gray-400 space-y-1">
 <li>Spotify is in a <b>limited beta</b>: right now only accounts Radius has approved can connect.</li>
 <li>There's no preview audio, just the song and a link.</li>
 <li>It refreshes about once a minute.</li>
 <li>To stop sharing, press <b>Disconnect Spotify</b>.</li>
 </ul>
 </div>

 <div>
 <p class="text-xs uppercase tracking-wide text-gray-500 mb-2">What it looks like (example data)</p>

 <div style="display:flex;align-items:center;gap:10px;background:#1a1a2e;border:1px solid #2d2d4e;border-radius:12px;padding:10px 14px;max-width:320px;font-family:sans-serif;">
 <div style="width:44px;height:44px;border-radius:6px;background:linear-gradient(135deg,#1db954,#0f6b30);"></div>
 <div style="overflow:hidden;flex:1;">
 <div style="color:#e2e8f0;font-size:13px;font-weight:600;">Song name</div>
 <div style="color:#94a3b8;font-size:12px;">Artist name</div>
 <div style="color:#1db954;font-size:11px;">Open in Spotify</div>
 </div>
 </div>
 </div>

 </div>

 </div>

 <h3 class="text-lg font-bold text-white mt-10 mb-2">Make a widget match your style</h3>

 <p class="text-gray-400 mb-4">
 Each widget has two parts: a styled box you can see, and a small script that keeps it
 fresh. You can restyle the box, but leave the script alone. Try it on this practice card.
 </p>

 <div id="lessons-widgets" class="space-y-6 mb-8"></div>

 <h3 class="text-lg font-bold text-white mb-2">What's inside a widget</h3>

 <p class="text-gray-400 mb-3">
 When you press an Insert button, this is the shape of what appears in your code:
 </p>

 <div data-snippet="anatomy" class="mb-3"></div>

 <ul class="list-disc list-inside text-sm text-gray-300 space-y-1">
 <li>Edit colors, sizes, and spacing inside the box's <code class="inline-code">style="..."</code>, or its CSS class if one is provided.</li>
 <li>Don't edit or delete the <code class="inline-code">id</code> names or the script, or the widget stops updating.</li>
 <li>To remove a widget, delete the whole block, from the comment at the top through the closing script tag.</li>
 <li>If you disconnect a service, also delete its widget block so it doesn't sit there empty.</li>
 </ul>

 </section>

 <!-- PLACEMENT -->
 <section id="placement" class="scroll-mt-24">

 <h2 class="text-2xl font-bold text-white mb-1">Where widgets go</h2>

 <p class="text-gray-400 mb-5">
 A widget is inserted <b>wherever your cursor is</b> in the editor. Click inside the
 <code class="inline-code">&lt;body&gt;</code> of your page, in the gaps between your other
 elements, then press the Insert button.
 </p>

 <div class="grid md:grid-cols-2 gap-4 mb-3">

 <div>
 <p class="text-sm font-semibold text-green-400 mb-2"> Good: between elements</p>
 <div data-snippet="placement" data-nocopy></div>
 </div>

 <div>
 <p class="text-sm font-semibold text-red-400 mb-2"> Bad: inside a tag</p>
 <div data-snippet="wrong" data-nocopy></div>
 </div>

 </div>

 <p class="text-sm text-gray-400">
 If a widget lands in the wrong place, press Ctrl+Z (or Cmd+Z) to undo and try again. Always insert widgets inside the page body, between your other elements.
 </p>

 </section>

 <!-- STARTER -->
 <section id="challenge" class="scroll-mt-24">
 <h2 class="text-2xl font-bold text-white mb-1">Build your own Radius profile</h2>
 <p class="text-gray-400 mb-5">Use this checklist to turn the lessons into a complete profile. Work in your real builder when you are ready, then preview it on desktop and mobile before saving.</p>
 <div class="bg-gray-800 border border-gray-700 rounded-2xl p-5 md:p-6">
 <div class="grid sm:grid-cols-2 gap-3 text-sm text-gray-300">
 <label class="flex gap-3 items-start"><input type="checkbox" class="mt-1 accent-green-500"> Add a page background or theme.</label>
 <label class="flex gap-3 items-start"><input type="checkbox" class="mt-1 accent-green-500"> Add a profile image with useful alt text.</label>
 <label class="flex gap-3 items-start"><input type="checkbox" class="mt-1 accent-green-500"> Add your name, introduction, and interests.</label>
 <label class="flex gap-3 items-start"><input type="checkbox" class="mt-1 accent-green-500"> Create a section for social links.</label>
 <label class="flex gap-3 items-start"><input type="checkbox" class="mt-1 accent-green-500"> Style at least one reusable card with a CSS class.</label>
 <label class="flex gap-3 items-start"><input type="checkbox" class="mt-1 accent-green-500"> Add a Radius widget where you want it.</label>
 <label class="flex gap-3 items-start"><input type="checkbox" class="mt-1 accent-green-500"> Check the layout at a narrow mobile width.</label>
 <label class="flex gap-3 items-start"><input type="checkbox" class="mt-1 accent-green-500"> Save your profile when you are happy with it.</label>
 </div>
 <p class="text-xs text-gray-500 mt-5">This checklist is a build guide; its checkmarks are not connected to your lesson progress.</p>
 </div>
 </section>

 <section id="starter" class="scroll-mt-24">

 <h2 class="text-2xl font-bold text-white mb-1">Starter template</h2>

 <p class="text-gray-400 mb-4">
 Not sure where to begin? Copy this, click in the builder's editor, select everything
 (Ctrl+A or Cmd+A), and paste. Then change the words and colors, and use the widget
 buttons at the marked spots.
 </p>

 <div data-snippet="starter"></div>

 </section>

 <!-- HELP -->
 <section id="help" class="scroll-mt-24">

 <h2 class="text-2xl font-bold text-white mb-4">Troubleshooting</h2>

 <div class="space-y-3">

 <details class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <summary class="font-semibold text-white">My changes disappeared</summary>
 <p class="text-sm text-gray-400 mt-2">
 Press the green <b>Save Profile</b> button. Edits only live in the editor until you save.
 </p>
 </details>

 <details class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <summary class="font-semibold text-white">A widget says "Loading..." or shows nothing</summary>
 <p class="text-sm text-gray-400 mt-2">
 Make sure you connected the service first, then wait a few seconds. If it's still
 empty, refresh the page. Spotify and Steam widgets hide themselves when there's
 nothing to show.
 </p>
 </details>

 <details class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <summary class="font-semibold text-white">Steam says "No recent games found"</summary>
 <p class="text-sm text-gray-400 mt-2">
 Check that your Steam profile <b>and</b> game details are public, and that you played
 something in the last 2 weeks.
 </p>
 </details>

 <details class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <summary class="font-semibold text-white">I can't connect Spotify</summary>
 <p class="text-sm text-gray-400 mt-2">
 Spotify is in limited beta, so only approved accounts can connect for now. Also check
 that your browser isn't blocking the pop-up window, and that you're signed in to the
 Spotify account you want to use.
 </p>
 </details>

 <details class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <summary class="font-semibold text-white">There's no button on my Apple Music widget</summary>
 <p class="text-sm text-gray-400 mt-2">
 The button only shows when Apple provides a preview for that song. Not every song has one.
 </p>
 </details>

 <details class="bg-gray-800 border border-gray-700 rounded-xl p-4">
 <summary class="font-semibold text-white">Something broke and I don't know why</summary>
 <p class="text-sm text-gray-400 mt-2">
 The most common causes are a missing closing tag (like <code class="inline-code">&lt;/div&gt;</code>),
 a missing quote mark in a <code class="inline-code">style="..."</code>, or a widget
 pasted in the wrong place. Press Ctrl+Z (or Cmd+Z) a few times to step back to when
 it last looked right.
 </p>
 </details>

 </div>

 </section>

 <!-- FINAL CTA -->
 <section class="bg-gray-800 border border-gray-700 rounded-2xl p-6 text-center">

 <h2 class="text-xl font-bold text-white mb-2">Ready to build?</h2>

 <p class="text-sm text-gray-400 mb-4">Open the builder and try what you learned.</p>

 <a href="dashboard.php" onclick="returnToBuilder(event)"
 class="inline-block px-5 py-2.5 bg-green-500 hover:bg-green-400 text-gray-900 font-bold rounded-lg">
 Back to the builder
 </a>

 </section>

 </main>

</div>

<script>

function returnToBuilder(event) {
 event.preventDefault();
 window.close();

 // Browsers only allow scripts to close tabs opened by a script.
 // If closing is blocked, send the user back to the builder instead.
 window.setTimeout(function () {
  if (!window.closed) {
   window.location.href = "dashboard.php";
  }
 }, 150);
}

const LESSONS = [

 {
 group: "basics",
 id: "skeleton",
 title: "1. The page skeleton",
 body: `<p>Every web page is built from <b>tags</b>. Most tags come in pairs: an opening tag like
<code>&lt;h1&gt;</code> and a closing tag like <code>&lt;/h1&gt;</code>. Whatever sits between them is what
the tag controls.</p>
<p>Your whole profile lives inside <code>&lt;html&gt;</code>, and everything people see goes inside
<code>&lt;body&gt;</code>.</p>`,
 task: "Change the name to yours and add a second paragraph.",
 code:
`<html>
 <body>
 <h1>Hi, I'm Alex</h1>
 <p>I like hiking, games and good coffee.</p>
 </body>
</html>`
 },

 {
 group: "basics",
 id: "text",
 title: "2. Text and links",
 body: `<p><code>&lt;h1&gt;</code> is the biggest heading, and <code>&lt;h2&gt;</code>, <code>&lt;h3&gt;</code> get
smaller. <code>&lt;p&gt;</code> is a paragraph. Wrap words in <code>&lt;b&gt;</code> for bold or
<code>&lt;i&gt;</code> for italic, and use <code>&lt;br&gt;</code> for a line break.</p>
<p>A link uses <code>&lt;a href="..."&gt;</code>. The address goes inside the quotes.</p>`,
 task: "Add an <h3> heading and make one word italic.",
 code:
`<h1>Big heading</h1>
<h2>Smaller heading</h2>
<p>A normal paragraph with <b>bold</b> and <i>italic</i> text.</p>
<p>Line one<br>Line two</p>
<a href="https://www.radius-create.com" target="_blank">Visit Radius</a>`
 },

 {
 group: "basics",
 id: "images",
 title: "3. Images",
 body: `<p>An image uses <code>&lt;img src="..."&gt;</code>. The easiest way to get a photo onto your profile is the
<b> Upload Image</b> button in the builder: upload a picture, then press <b>Insert &lt;img&gt; at cursor</b>
and it writes the tag for you.</p>
<p><code>alt</code> describes the picture for people who can't see it, and <code>border-radius:50%</code> makes
it a circle. This practice image is a built-in green circle.</p>`,
 task: "Change the width and height to 80px. Then try border-radius:12px for a rounded square.",
 code:
`<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Crect width='120' height='120' rx='60' fill='%234ade80'/%3E%3C/svg%3E"
 alt="My profile picture"
 style="width:120px; height:120px; border-radius:50%; max-width:100%;">`
 },

 {
 group: "basics",
 id: "lists",
 title: "4. Lists and boxes",
 body: `<p>Use <code>&lt;ul&gt;</code> for a bulleted list, with one <code>&lt;li&gt;</code> for each item. Use
<code>&lt;ol&gt;</code> for a numbered one.</p>
<p>A <code>&lt;div&gt;</code> is an invisible box. It doesn't look like anything until you style it, but it lets
you group things together. You'll see them everywhere.</p>`,
 task: "Add a fourth list item, then change the div's background color.",
 code:
`<h2>Things I'm into</h2>
<ul>
 <li>Gaming</li>
 <li>Coding</li>
 <li>Live music</li>
</ul>

<div style="background:#eef2ff; padding:12px; border-radius:8px;">
 A <b>div</b> is an invisible box you can style.
</div>`
 },

 {
 group: "basics",
 id: "styling",
 title: "5. Colors, fonts and spacing",
 body: `<p>Style anything with the <code>style="..."</code> attribute. Put one rule after another, each ending with
a semicolon: <code>property: value;</code></p>
<p>Useful ones: <code>color</code> (text), <code>background</code>, <code>padding</code> (space inside),
<code>margin</code> (space outside), <code>border-radius</code> (round corners), <code>font-size</code>, and
<code>font-family</code>. Colors are usually hex codes like <code>#4ade80</code>. Search "color picker" to find yours.</p>`,
 task: "Make the background #052e16 and the heading white.",
 code:
`<div style="background:#1a1a2e; color:#e2e8f0; padding:20px; border-radius:12px; font-family:Arial;">
 <h1 style="color:#4ade80; margin:0 0 8px;">My Profile</h1>
 <p style="margin:0; font-size:15px;">Try changing the colors!</p>
</div>`
 },

 {
 group: "basics",
 id: "layout",
 title: "6. Putting things side by side",
 body: `<p><code>display:flex</code> lines a box's children up in a row. <code>gap</code> adds space between them,
<code>align-items:center</code> centers them up and down, and <code>justify-content:center</code> centers them
left to right.</p>
<p>This is how the widgets put album art next to a song title.</p>`,
 task: "Add a third box next to the circle.",
 code:
`<div style="display:flex; gap:12px; align-items:center;">
 <div style="width:56px; height:56px; border-radius:50%; background:#4ade80;"></div>
 <div>
 <b>Alex</b><br>
 <span style="color:#64748b;">Plays guitar</span>
 </div>
</div>

<div style="display:flex; justify-content:center; margin-top:16px;">
 <div style="background:#e2e8f0; padding:10px 16px; border-radius:8px;">A centered box</div>
</div>`
 },

 {
 group: "advanced",
 id: "css-classes",
 title: "7. CSS classes and reusable styles",
 body: `<p>Inline styles are useful for quick experiments, but a <code>class</code> lets you apply the same design to many elements. Put CSS rules inside a <code>&lt;style&gt;</code> tag, usually near the top of your page.</p>
<p>In this example, both cards use the same <code>profile-card</code> class. Change the class rule once and both cards update.</p>`,
 task: "Change the card background, add a border, and give both cards more rounded corners.",
 code:
`<style>
 .profile-card {
 background: #1e293b;
 color: #f8fafc;
 padding: 16px;
 margin-bottom: 12px;
 border-radius: 12px;
 border: 1px solid #475569;
 }
</style>

<div class="profile-card">
 <h2>About me</h2>
 <p>I like art, music, and games.</p>
</div>

<div class="profile-card">
 <h2>Currently into</h2>
 <p>Learning to build my own website.</p>
</div>`
 },

 {
 group: "advanced",
 id: "backgrounds",
 title: "8. Backgrounds, gradients, and visual themes",
 body: `<p>Use <code>background-color</code> for a solid color, <code>background-image</code> for an image, and <code>linear-gradient()</code> for a blend of colors. Keep text readable by checking the contrast between the text and background.</p>
<p>For background images, use a URL that is publicly accessible or an image uploaded through the Radius builder. A background image should not make important text hard to read.</p>`,
 task: "Try a different pair of gradient colors. Then add a subtle border to the card.",
 code:
`<div style="
 max-width: 440px;
 padding: 24px;
 border-radius: 16px;
 color: white;
 background: linear-gradient(135deg, #312e81, #7e22ce, #be185d);
 border: 1px solid rgba(255,255,255,.25);
">
 <h1 style="margin-top:0;">My corner of the internet</h1>
 <p style="line-height:1.6;">A little space for the things I enjoy.</p>
</div>`
 },

 {
 group: "advanced",
 id: "profile-sections",
 title: "9. Build profile sections and image galleries",
 body: `<p>Most profiles are made from separate sections: an introduction, links, interests, photos, and widgets. Use semantic headings to organize the page, and use CSS Grid to make a gallery.</p>
<p>The <code>alt</code> text on each image should describe what is shown. If an image is only decoration, an empty <code>alt</code> value is appropriate.</p>`,
 task: "Add another gallery item and change the grid to show two columns instead of three.",
 code:
`<style>
 .gallery {
 display: grid;
 grid-template-columns: repeat(3, minmax(0, 1fr));
 gap: 10px;
 }
 .gallery-item {
 min-height: 90px;
 display: grid;
 place-items: center;
 background: #334155;
 color: white;
 border-radius: 10px;
 padding: 10px;
 }
</style>

<section>
 <h2>Things I like</h2>
 <div class="gallery">
 <div class="gallery-item">Photography</div>
 <div class="gallery-item">Music</div>
 <div class="gallery-item">Gaming</div>
 </div>
</section>`
 },

 {
 group: "advanced",
 id: "responsive",
 title: "10. Make your profile work on mobile",
 body: `<p>A layout that looks good on a wide monitor may be too cramped on a phone. A media query applies CSS only when the screen matches a condition.</p>
<p>This example places the profile card and details side by side on wider screens, then stacks them on screens 600 pixels wide or narrower. The viewport meta tag in your starter template helps mobile browsers size the page correctly.</p>`,
 task: "Change the mobile breakpoint to 700px. Resize the preview area or use your browser's device preview to test it.",
 code:
`<style>
 .profile-layout {
 display: flex;
 align-items: center;
 gap: 16px;
 max-width: 560px;
 padding: 18px;
 background: #1e293b;
 color: white;
 border-radius: 14px;
 }
 .avatar {
 width: 88px;
 height: 88px;
 flex: 0 0 88px;
 border-radius: 50%;
 background: linear-gradient(135deg, #34d399, #2563eb);
 }
 @media (max-width: 600px) {
 .profile-layout {
 align-items: flex-start;
 flex-direction: column;
 }
 }
</style>

<div class="profile-layout">
 <div class="avatar" role="img" aria-label="Decorative gradient avatar"></div>
 <div>
 <h2>Alex Morgan</h2>
 <p>Artist, gamer, and music fan. Usually making something.</p>
 </div>
</div>`
 },

 {
 group: "advanced",
 id: "hover-effects",
 title: "11. Hover effects and transitions",
 body: `<p>CSS pseudo-classes such as <code>:hover</code> let an element change when a pointer moves over it. Transitions make the change feel smoother.</p>
<p>Keep effects subtle and make sure the page is still usable with touchscreens and keyboards. A hover effect should never be the only way to reveal important information.</p>`,
 task: "Change the lift amount and transition duration. Try changing the border color too.",
 code:
`<style>
 .link-card {
 display: block;
 max-width: 300px;
 padding: 18px;
 color: white;
 text-decoration: none;
 background: #1e293b;
 border: 1px solid #475569;
 border-radius: 12px;
 transition: transform .2s ease, border-color .2s ease;
 }
 .link-card:hover,
 .link-card:focus-visible {
 transform: translateY(-4px);
 border-color: #4ade80;
 }
</style>

<a class="link-card" href="#example">
 <h2>My links</h2>
 <p>Find me around the web.</p>
</a>`
 },

 {
 group: "widgets",
 id: "customize",
 title: "Practice: restyle a widget card",
 body: `<p>This card uses made-up data, but it's built like a real widget: a flex row with art on the left and
text on the right.</p>
<p>• Change <code>background</code> to <code>#0f172a</code> or <code>#052e16</code>.<br>
• Make the corners square with <code>border-radius:0</code>.<br>
• Make it wider with <code>max-width:420px</code>.</p>`,
 task: "Turn it purple: background #2e1065, and the art gradient from #a855f7 to #6b21a8.",
 code:
`<div style="display:flex; align-items:center; gap:10px; background:#1a1a2e; border:1px solid #2d2d4e; border-radius:12px; padding:10px 14px; max-width:320px; font-family:sans-serif;">

 <div style="width:44px; height:44px; border-radius:6px; background:linear-gradient(135deg,#1db954,#0f6b30);"></div>

 <div style="overflow:hidden; flex:1;">
 <div style="color:#e2e8f0; font-size:13px; font-weight:600;">Song name</div>
 <div style="color:#94a3b8; font-size:12px;">Artist name</div>
 <div style="color:#1db954; font-size:11px;">Open in Spotify</div>
 </div>

</div>`
 }

];

const SNIPPETS = {

 placement:
`<body>
 <h1>My Profile</h1>

 <!-- cursor here, then press an Insert button -->

 <p>More about me</p>
</body>`,

 wrong:
`<h1 style="color: ← cursor here">
 My Profile
</h1>`,

 anatomy:
`<!-- Radius: Spotify Recently Played (auto-updates) -->

<!-- 1) The box people see. Style this part. -->
<div id="radius-spotify-123" style="background:#1a1a2e; border-radius:12px; ...">
 <img ...>
 <div> song name, artist, "Open in Spotify" link </div>
</div>

<!-- 2) The script that keeps it fresh. Leave this alone. -->
<script>
 ... fetches your latest song every minute ...
<\/script>`,

 starter:
`<!DOCTYPE html>
<html>
<head>
 <meta charset="UTF-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>My Radius Profile</title>
 <style>
 body {
 font-family: Arial, sans-serif;
 background: #0f172a;
 color: #e2e8f0;
 margin: 0;
 padding: 24px;
 }
 .card {
 background: #1a1a2e;
 border: 1px solid #2d2d4e;
 border-radius: 12px;
 padding: 16px;
 margin-bottom: 16px;
 max-width: 520px;
 }
 h1 { color: #4ade80; margin-top: 0; }
 </style>
</head>
<body>

 <div class="card">
 <h1>Your Name</h1>
 <p>Write a sentence or two about yourself.</p>
 </div>

 <div class="card">
 <h2>What I'm listening to</h2>
 <!-- Click here, then press "Add Spotify" or "Add Apple Music" -->
 </div>

 <div class="card">
 <h2>What I'm playing</h2>
 <!-- Click here, then press "Add Steam Games" -->
 </div>

</body>
</html>`

};

/* ---------- progress (remembered in this browser) ---------- */

const STORE_KEY = "radiusLearnDone";

function loadDone() {
 try {
 const v = JSON.parse(localStorage.getItem(STORE_KEY) || "[]");
 return Array.isArray(v) ? v : [];
 } catch (e) {
 return [];
 }
}

function saveDone(list) {
 try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) {}
}

let done = loadDone();

const DONE_ON = "done-btn shrink-0 px-3 py-1 rounded-lg text-xs font-semibold border border-green-500 bg-green-500 text-gray-900";
const DONE_OFF = "done-btn shrink-0 px-3 py-1 rounded-lg text-xs font-semibold border border-gray-600 text-gray-300 hover:bg-gray-700";

function refreshProgress() {

 const ids = LESSONS.map(function (l) { return l.id; });
 const count = ids.filter(function (id) { return done.indexOf(id) !== -1; }).length;
 const pct = Math.round(count / ids.length * 100);

 document.querySelectorAll(".progress-fill").forEach(function (el) {
 el.style.width = pct + "%";
 });

 document.querySelectorAll(".progress-label").forEach(function (el) {
 el.textContent = count + " of " + ids.length + " lessons done";
 });

 LESSONS.forEach(function (l) {

 const isDone = done.indexOf(l.id) !== -1;

 const btn = document.querySelector("#" + l.id + " .done-btn");
 if (btn) {
 btn.className = isDone ? DONE_ON : DONE_OFF;
 btn.textContent = isDone ? "✓ Done" : "Mark as done";
 }

 document.querySelectorAll('[data-nav="' + l.id + '"] .tick').forEach(function (t) {
 t.textContent = isDone ? "✓" : "";
 });
 });
}

/* ---------- copy helpers ---------- */

function fallbackCopy(text) {
 const t = document.createElement("textarea");
 t.value = text;
 t.style.position = "fixed";
 t.style.opacity = "0";
 document.body.appendChild(t);
 t.select();
 try { document.execCommand("copy"); } catch (e) {}
 document.body.removeChild(t);
}

function copyText(text, btn) {

 const done = function () {
 const old = btn.textContent;
 btn.textContent = "Copied!";
 setTimeout(function () { btn.textContent = old; }, 1200);
 };

 if (navigator.clipboard && navigator.clipboard.writeText) {
 navigator.clipboard.writeText(text).then(done).catch(function () {
 fallbackCopy(text);
 done();
 });
 } else {
 fallbackCopy(text);
 done();
 }
}

/* ---------- lesson cards with practice editors ---------- */

LESSONS.forEach(function (lesson) {

 const host = document.getElementById("lessons-" + lesson.group);

 if (!host) {
 return;
 }

 const card = document.createElement("div");
 card.id = lesson.id;
 card.className = "bg-gray-800 border border-gray-700 rounded-2xl p-5 md:p-6 scroll-mt-24";

 card.innerHTML = `
 <div class="flex items-start justify-between gap-3 mb-3">
 <h3 class="lesson-title text-lg font-bold text-white"></h3>
 <button type="button" class="done-btn"></button>
 </div>

 <div class="lesson-body prose-lite text-sm text-gray-300 mb-3"></div>

 <div class="bg-gray-900 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 mb-4">
 <span class="font-semibold text-green-400"> Try this:</span>
 <span class="task-text"></span>
 </div>

 <div class="grid md:grid-cols-2 gap-3">
 <div>
 <div class="flex items-center justify-between mb-1">
 <span class="text-xs uppercase tracking-wide text-gray-400">Edit me</span>
 <span class="flex gap-2">
 <button type="button" class="reset px-2 py-0.5 bg-gray-700 hover:bg-gray-600 rounded text-xs">Reset</button>
 <button type="button" class="copy px-2 py-0.5 bg-gray-700 hover:bg-gray-600 rounded text-xs">Copy</button>
 </span>
 </div>
 <textarea class="code w-full h-56 bg-gray-900 text-green-300 text-xs p-3 rounded-lg border border-gray-700 outline-none" spellcheck="false"></textarea>
 </div>
 <div>
 <div class="text-xs uppercase tracking-wide text-gray-400 mb-1">Result</div>
 <iframe sandbox class="w-full h-56 bg-white rounded-lg border border-gray-700" title="Preview"></iframe>
 </div>
 </div>`;

 card.querySelector(".lesson-title").textContent = lesson.title;
 card.querySelector(".lesson-body").innerHTML = lesson.body;
 card.querySelector(".task-text").textContent = lesson.task;

 const textarea = card.querySelector("textarea");
 const frame = card.querySelector("iframe");

 textarea.value = lesson.code;

 let timer = null;

 function render() {
 frame.srcdoc = textarea.value;
 }

 textarea.addEventListener("input", function () {
 clearTimeout(timer);
 timer = setTimeout(render, 150);
 });

 card.querySelector(".reset").addEventListener("click", function () {
 textarea.value = lesson.code;
 render();
 });

 card.querySelector(".copy").addEventListener("click", function (e) {
 copyText(textarea.value, e.currentTarget);
 });

 card.querySelector(".done-btn").addEventListener("click", function () {
 const i = done.indexOf(lesson.id);
 if (i === -1) { done.push(lesson.id); } else { done.splice(i, 1); }
 saveDone(done);
 refreshProgress();
 });

 host.appendChild(card);

 render();

 // sidebar link for this lesson
 const navHost = document.getElementById("navLessons-" + lesson.group);

 if (navHost) {
 const a = document.createElement("a");
 a.href = "#" + lesson.id;
 a.setAttribute("data-nav", lesson.id);
 a.className = "flex items-center gap-2 pl-5 pr-3 py-1 rounded hover:bg-gray-800 text-gray-400 text-[13px]";
 a.innerHTML = '<span class="tick w-4 text-green-400"></span><span class="nav-title"></span>';
 a.querySelector(".nav-title").textContent = lesson.title;
 navHost.appendChild(a);
 }
});

/* ---------- code blocks (some with a copy button) ---------- */

document.querySelectorAll("[data-snippet]").forEach(function (el) {

 const code = SNIPPETS[el.getAttribute("data-snippet")];

 if (!code) {
 return;
 }

 const wrap = document.createElement("div");
 wrap.className = "relative";

 const pre = document.createElement("pre");
 pre.className = "code bg-gray-900 border border-gray-700 rounded-lg p-4 text-xs text-green-300 overflow-x-auto";

 const inner = document.createElement("code");
 inner.textContent = code;
 pre.appendChild(inner);

 if (!el.hasAttribute("data-nocopy")) {

 pre.className += " pr-16";

 const btn = document.createElement("button");
 btn.type = "button";
 btn.textContent = "Copy";
 btn.className = "absolute top-2 right-2 px-2 py-0.5 bg-gray-700 hover:bg-gray-600 rounded text-xs";

 btn.addEventListener("click", function () {
 copyText(code, btn);
 });

 wrap.appendChild(btn);
 }

 wrap.appendChild(pre);
 el.appendChild(wrap);
});

/* ---------- widget tabs ---------- */

const TAB_COLORS = {
 steam: "bg-blue-800 text-white",
 apple: "bg-pink-600 text-white",
 spotify: "bg-green-600 text-white"
};

const TAB_BASE = "tab px-4 py-2 rounded-lg text-sm font-semibold ";
const TAB_IDLE = "bg-gray-700 text-gray-300 hover:bg-gray-600";

function showTab(name) {

 document.querySelectorAll(".tab-panel").forEach(function (p) {
 p.classList.toggle("hidden", p.id !== "tab-" + name);
 });

 document.querySelectorAll("#widgetTabs .tab").forEach(function (b) {
 const key = b.getAttribute("data-tab");
 b.className = TAB_BASE + (key === name ? TAB_COLORS[key] : TAB_IDLE);
 });
}

document.querySelectorAll("#widgetTabs .tab").forEach(function (b) {
 b.addEventListener("click", function () {
 showTab(b.getAttribute("data-tab"));
 });
});

showTab("steam");

/* ---------- phone jump menu ---------- */

(function () {

 const select = document.getElementById("jump");

 if (!select) {
 return;
 }

 const items = [["#start", "Start here"], ["#basics", "HTML basics"]];

 LESSONS.filter(function (l) { return l.group === "basics"; }).forEach(function (l) {
 items.push(["#" + l.id, " " + l.title]);
 });

 items.push(["#advanced", "CSS and advanced layouts"]);
 LESSONS.filter(function (l) { return l.group === "advanced"; }).forEach(function (l) {
 items.push(["#" + l.id, " " + l.title]);
 });

 items.push(["#widgets", "Widgets"], ["#placement", "Where widgets go"],
 ["#challenge", "Build challenge"], ["#starter", "Starter template"], ["#help", "Troubleshooting"]);

 items.forEach(function (it) {
 const o = document.createElement("option");
 o.value = it[0];
 o.textContent = it[1];
 select.appendChild(o);
 });

 select.addEventListener("change", function () {
 window.location.hash = select.value;
 });
})();

refreshProgress();

</script>

</body>

</html>