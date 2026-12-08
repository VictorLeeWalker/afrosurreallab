const el = id => document.getElementById(id);

const escapeHTML = value =>
  String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));

function external(url, label) {
  return `
    <a href="${escapeHTML(url)}"
       target="_blank"
       rel="noopener noreferrer">
      ${escapeHTML(label)}
    </a>
  `;
}

function cover(book) {
  return `
    <div class="bookcover">
      <span class="fallback">
        ${escapeHTML(book.title)}
      </span>

      <img
        src="https://covers.openlibrary.org/b/isbn/${book.isbn}-L.jpg?default=false"
        alt="Cover of ${escapeHTML(book.title)}"
        loading="lazy"
        onerror="this.remove()"
      >
    </div>
  `;
}

let filter = "All";

const categories = [
  "All",
  "Books",
  "Articles & essays",
  "Interviews",
  "Websites",
  "Films",
  "Video & audio"
];

categories.forEach(category => {

  const button = document.createElement("button");

  button.type = "button";
  button.textContent = category;

  button.setAttribute(
    "aria-pressed",
    String(category === filter)
  );

  button.addEventListener("click", () => {

    filter = category;

    el("filters")
      .querySelectorAll("button")
      .forEach(otherButton => {

        otherButton.setAttribute(
          "aria-pressed",
          String(otherButton === button)
        );

      });

    render();

  });

  el("filters").appendChild(button);

});

function render() {

  const query = el("search")
    .value
    .toLowerCase()
    .trim();

  const match = item =>
    Object.values(item)
      .join(" ")
      .toLowerCase()
      .includes(query);

  const matchingBooks =
    filter === "All" || filter === "Books"
      ? books.filter(match)
      : [];

  const matchingEntries =
    filter === "Books"
      ? []
      : entries.filter(entry =>
          (filter === "All" || entry.type === filter)
          && match(entry)
        );

  el("booksection").hidden =
    matchingBooks.length === 0;

  el("entrysection").hidden =
    matchingEntries.length === 0;

  const total =
    matchingBooks.length + matchingEntries.length;

  el("count").textContent =
    total === 0
      ? "No resources match your search."
      : `${total} resource${total === 1 ? "" : "s"} found`;

  el("books").innerHTML =
    matchingBooks.map(book => `
      <article class="book">

        <button
          type="button"
          data-index="${books.indexOf(book)}">

          ${cover(book)}

          <span class="booktitle">
            ${escapeHTML(book.title)}
          </span>

        </button>

        <span class="muted">
          ${escapeHTML(book.author)}
        </span>

      </article>
    `).join("");

  el("entries").innerHTML =
    matchingEntries.map(entry => `
      <article class="resource">

        <p class="meta">
          ${escapeHTML(entry.type)}
          ·
          ${escapeHTML(entry.classification)}
        </p>

        <h3>${escapeHTML(entry.title)}</h3>

        <p class="muted">
          ${escapeHTML(entry.author)}
          ·
          ${escapeHTML(entry.year)}
        </p>

        <p>${escapeHTML(entry.description)}</p>

        ${external(entry.url, "Explore resource")}

      </article>
    `).join("");

  el("books")
    .querySelectorAll("button")
    .forEach(button => {

      button.addEventListener("click", () => {

        const book =
          books[Number(button.dataset.index)];

        openBook(book);

      });

    });

}

function openBook(book) {

  el("detailbody").innerHTML = `

    <div class="detail">

      ${cover(book)}

      <div>

        <p class="meta">Literary resource</p>

        <h2 id="detailtitle">
          ${escapeHTML(book.title)}
        </h2>

        <p class="muted">
          ${escapeHTML(book.author)}
        </p>

        <p class="muted">
          ${escapeHTML(book.year)}
        </p>

      </div>

    </div>

    <h3>Synopsis</h3>

    <p>
      ${escapeHTML(book.synopsis)}
    </p>

    <h3>Why This Book Is Relevant</h3>

    <p>
      ${escapeHTML(book.relevance)}
    </p>

    <h3>Explore This Book</h3>

    <div class="buttons">

      ${external(
        book.source,
        "Source and publication information"
      )}

    </div>

    <h3 style="margin-top: 25px;">
      Support Black-Owned Booksellers
    </h3>

    <p>
      ${external(book.seller, book.sellerLabel)}
    </p>

    <p class="muted">
      Book availability may change.
    </p>

  `;

  el("details").showModal();

}

el("close").addEventListener("click", () => {
  el("details").close();
});

el("search").addEventListener("input", render);

render();
 
