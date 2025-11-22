const formulario = document.forms["frmRegistro"];
const button = document.forms["frmRegistro"].elements["btnRegistro"];

const modal = new bootstrap.Modal(document.getElementById("idModal"), {});
const bodyModal = document.getElementById("idBodyModal");

const $ = (id) => document.getElementById(id);
const inpNombre = $("idNombre");
const inpApellidos = $("idApellidos");
const inpFecha = $("idFechaNac");
const inpCorreo = $("idCorreo");
const inpPass = $("idPassword");
const inpPass2 = $("idPasswordRepetir");
const selPais = $("idCmPais");

const intereses = [
  $("idCkProgramacion"),
  $("idCkBD"),
  $("idCkRedes"),
  $("idCkSeguridad"),
];
const carreras = document.getElementsByName("idRdCarrera");

function setState(input, ok) {
  if (!input) return;
  input.classList.remove("is-valid", "is-invalid");
  input.classList.add(ok ? "is-valid" : "is-invalid");
}
function clearModalBody() {
  while (bodyModal.firstChild) bodyModal.removeChild(bodyModal.firstChild);
}
function isFuture(dateStr) {
  const d = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d > today;
}
function regexEmail(value) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return re.test(String(value).toLowerCase());
}
function anyChecked(list) {
  return list.some((el) => el.checked);
}
function radioSelected(nodeList) {
  for (const r of nodeList) if (r.checked) return r;
  return null;
}

function validarFormulario() {
  let ok = true;

  const nombreOk = inpNombre.value.trim() !== "";
  setState(inpNombre, nombreOk);
  ok &&= nombreOk;

  const apeOk = inpApellidos.value.trim() !== "";
  setState(inpApellidos, apeOk);
  ok &&= apeOk;

  const fechaLleno = inpFecha.value.trim() !== "";
  const fechaNoFutura = fechaLleno && !isFuture(inpFecha.value); // b)
  setState(inpFecha, fechaLleno && fechaNoFutura);
  ok &&= fechaLleno && fechaNoFutura;

  const correoLleno = inpCorreo.value.trim() !== "";
  const correoOk = correoLleno && regexEmail(inpCorreo.value);   // c)
  setState(inpCorreo, correoOk);
  ok &&= correoOk;

  const passLleno = inpPass.value !== "";
  const pass2Lleno = inpPass2.value !== "";
  const passIguales = passLleno && pass2Lleno && inpPass.value === inpPass2.value; // d)
  setState(inpPass, passIguales);
  setState(inpPass2, passIguales);
  ok &&= passIguales;

  const interesesOk = anyChecked(intereses);
  intereses.forEach((c) => setState(c, interesesOk));
  ok &&= interesesOk;

  const carreraSel = radioSelected(carreras);
  for (const r of carreras) setState(r, !!carreraSel);
  ok &&= !!carreraSel;

  const paisOk = selPais.selectedIndex > 0;
  setState(selPais, paisOk);
  ok &&= paisOk;

  return {
    ok,
    datos: ok
      ? {
          nombre: inpNombre.value.trim(),
          apellidos: inpApellidos.value.trim(),
          fechaNacimiento: inpFecha.value,
          correo: inpCorreo.value.trim(),
          intereses: intereses
            .filter((i) => i.checked)
            .map((i) => i.nextElementSibling.textContent.trim()),
          carrera: carreraSel
            ? carreraSel.nextElementSibling.textContent.trim()
            : "",
          pais: selPais.options[selPais.selectedIndex].text,
        }
      : null,
  };
}

function construirTabla(datos) {
  clearModalBody();

  const wrapper = document.createElement("div");
  wrapper.className = "table-responsive";

  const table = document.createElement("table");
  table.className = "table table-striped table-hover table-bordered";

  const thead = document.createElement("thead");
  const trh = document.createElement("tr");
  ["Campo", "Valor"].forEach((t) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.className = "text-center";
    th.appendChild(document.createTextNode(t));
    trh.appendChild(th);
  });
  thead.appendChild(trh);

  const tbody = document.createElement("tbody");

  const filas = [
    ["Nombres", datos.nombre],
    ["Apellidos", datos.apellidos],
    ["Fecha nacimiento", datos.fechaNacimiento],
    ["Correo electrónico", datos.correo],
    ["Intereses", datos.intereses.join(", ") || "—"],
    ["Carrera", datos.carrera || "—"],
    ["País de origen", datos.pais],
  ];

  for (const [k, v] of filas) {
    const tr = document.createElement("tr");
    const td1 = document.createElement("td");
    td1.appendChild(document.createTextNode(k));
    const td2 = document.createElement("td");
    td2.appendChild(document.createTextNode(v));
    tr.appendChild(td1);
    tr.appendChild(td2);
    tbody.appendChild(tr);
  }

  table.appendChild(thead);
  table.appendChild(tbody);
  wrapper.appendChild(table);
  bodyModal.appendChild(wrapper);
}

button.onclick = () => {
  const res = validarFormulario();
  if (res.ok) {
    construirTabla(res.datos);
    modal.show();
  } else {
    const firstInvalid =
      document.querySelector(".is-invalid") || formulario.elements[0];
    firstInvalid?.focus();
  }
};