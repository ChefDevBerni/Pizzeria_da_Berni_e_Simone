const ingredientGroups = [
  {
    label: "Soße / Basis",
    required: true,
    items: ["Tomatensoße", "Weiße Soße"],
  },
  {
    label: "Käse",
    items: ["Mozzarella", "Parmesan", "Gorgonzola", "Burrata"],
  },
  {
    label: "Gemüse",
    items: [
      "Champignons",
      "Paprika",
      "Zwiebeln",
      "Mais",
      "Cherrytomaten",
      "Rucola",
      "Brokkoli",
      "Zucchini",
      "Artischocken",
      "Oliven",
      "Peperoni",
      "Jalapeños",
      "Kapern",
      "Getrocknete Tomaten",
      "Ananas",
    ],
  },
  {
    label: "Fleisch & Wurst",
    items: [
      "Salami",
      "Peperoni-Salami",
      "Prosciutto",
      "Kochschinken",
      "Hähnchenbrust",
      "Parmaschinken",
    ],
  },
  {
    label: "Fisch & Meeresfrüchte",
    items: ["Thunfisch", "Garnelen"],
  },
  {
    label: "Extras & Toppings",
    items: ["Chiliöl", "Knoblauchöl"],
  },
];

const pizzas = document.querySelector("#pizzas");
const template = document.querySelector("#pizza-template");
const form = document.querySelector("#pizza-form");
const addPizzaButton = document.querySelector("#add-pizza");
const statusElement = document.querySelector("#form-status");
const submitButton = form.querySelector('[type="submit"]');
function createOption(group, item, pizzaIndex) {
  const label = document.createElement("label");
  label.className = "option";

  const input = document.createElement("input");
  input.type = group.required ? "radio" : "checkbox";
  input.name = `${group.label.toLowerCase()}_${pizzaIndex}`;
  input.value = item;
  input.required = group.required;

  label.append(input, document.createTextNode(item));
  return label;
}

function createIngredientGroup(group, pizzaIndex) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "ingredient-group";

  const legend = document.createElement("legend");
  legend.textContent = group.label;
  if (group.required) {
    const required = document.createElement("span");
    required.textContent = " (Pflicht)";
    legend.append(required);
  }
  fieldset.append(legend);

  const options = document.createElement("div");
  options.className = "options";
  group.items.forEach((item) => options.append(createOption(group, item, pizzaIndex)));
  fieldset.append(options);
  return fieldset;
}

function updatePizzaNumbers() {
  const cards = [...pizzas.querySelectorAll(".pizza-card")];
  cards.forEach((card, index) => {
    card.querySelector(".pizza-number").textContent = index + 1;
    card.querySelector(".remove-pizza").hidden = cards.length === 1;
  });
}

function addPizza() {
  const card = template.content.firstElementChild.cloneNode(true);
  const pizzaIndex = pizzas.children.length + 1;
  const baseGroup = card.querySelector(".base-group");
  const toppingGroups = card.querySelector(".topping-groups");

  card.querySelector(".remove-pizza").addEventListener("click", () => {
    card.remove();
    updatePizzaNumbers();
  });

  const base = createIngredientGroup(ingredientGroups[0], pizzaIndex);
  baseGroup.replaceWith(base);
  ingredientGroups.slice(1).forEach((group) => {
    toppingGroups.append(createIngredientGroup(group, pizzaIndex));
  });

  pizzas.append(card);
  updatePizzaNumbers();
}

function getPizzaSummary() {
  return [...pizzas.querySelectorAll(".pizza-card")]
    .map((card, index) => {
      const base = card.querySelector('input[type="radio"]:checked')?.value;
      const toppings = [...card.querySelectorAll('input[type="checkbox"]:checked')].map(
        (input) => input.value,
      );
      return `Pizza ${index + 1}: ${base || "Keine Basis"}\nZutaten: ${
        toppings.length ? toppings.join(", ") : "Keine zusätzlichen Zutaten"
      }`;
    })
    .join("\n\n");
}

addPizzaButton.addEventListener("click", addPizza);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusElement.textContent = "";
  statusElement.classList.remove("error");

  document.querySelector("#order-summary").value = getPizzaSummary();
  submitButton.disabled = true;
  submitButton.textContent = "Wird abgeschickt...";

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });

    if (!response.ok) {
      throw new Error("Formularversand fehlgeschlagen");
    }

    form.reset();
    pizzas.innerHTML = "";
    addPizza();
    statusElement.textContent = "Danke! Deine Wunschliste wurde abgeschickt.";
  } catch (error) {
    statusElement.textContent =
      "Die Wunschliste konnte nicht abgeschickt werden. Bitte versuche es später erneut.";
    statusElement.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Wunschliste abschicken";
  }
});

addPizza();
