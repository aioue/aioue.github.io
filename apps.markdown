---
layout: page
title: apps
permalink: /apps/
---

<ul class="app-list">
{%- for app in site.data.apps %}
  <li class="app">
    <a class="app-thumb" href="{{ app.url }}"><img src="{{ app.image }}" alt="" loading="lazy"></a>
    <div>
      <h2><a href="{{ app.url }}">{{ app.name }}</a></h2>
      <p>{{ app.description }}</p>
      <p class="app-links"><a href="{{ app.url }}">Website</a> · <a href="{{ app.repo }}">Source</a></p>
    </div>
  </li>
{%- endfor %}
</ul>
