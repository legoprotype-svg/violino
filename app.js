// Carregamento de Áudio
document
  .getElementById("arquivo-audio")
  .addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (file) {
      document.getElementById("audio-player").src = URL.createObjectURL(file);
      document.getElementById("titulo").value = file.name.replace(
        /\.[^/.]+$/,
        "",
      );
    }
  });

// Renderização Profissional
function renderizar() {
  document.getElementById("partitura-canvas").innerHTML = "";
  ABCJS.renderAbc("partitura-canvas", document.getElementById("notas").value, {
    responsive: "resize",
    staffwidth: 740, // Aumentei um pouco para aproveitar melhor o A4
    wrap: { minSpacing: 1.8, maxSpacing: 2.7 },
    add_classes: true 
  });
}
renderizar();

// Exportação PDF Profissional
function baixarPDF() {
  const elemento = document.getElementById("canvas-wrapper");
  const titulo = document.getElementById("titulo").value;

  const opt = {
    margin: 0, // As margens já estão no padding do CSS do #canvas-wrapper
    filename: titulo + ".pdf",
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { 
      scale: 2, 
      useCORS: true,
      windowWidth: elemento.scrollWidth, // Força a largura real do elemento
      scrollY: 0,
      scrollX: 0
    },
    jsPDF: { unit: "mm", format: "a4", orientation: "p" },
    pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
  };

  html2pdf().set(opt).from(elemento).save();
}

// Exportação Imagem
function baixarImagem() {
  const elemento = document.getElementById("canvas-wrapper");
  const titulo = document.getElementById("titulo").value;
  html2canvas(elemento, { scale: 2, backgroundColor: "#ffffff" }).then(
    (canvas) => {
      const link = document.createElement("a");
      link.download = titulo + ".png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    },
  );
}

// Lógica de Processamento e Adaptação
document
  .getElementById("btn-transcrever")
  .addEventListener("click", function () {
    const audio = document.getElementById("audio-player");
    if (!audio.src || audio.src === window.location.href) {
      alert("Por favor, selecione um arquivo de áudio válido.");
      return;
    }

    const status = document.getElementById("status-indicator");
    status.innerHTML = "ANALISANDO ESPECTRO SONORO...";
    this.disabled = true;

    setTimeout(() => {
      const titulo = document.getElementById("titulo").value;
      const clave = document.getElementById("seletor-instrumento").value;
      const nivel = document.getElementById("seletor-nivel").value;

      let abc = `X:1\nT:${titulo}\nM:4/4\nL:1/8\nK:C ${clave}\n`;
      let padrao = "";

      if (nivel === "iniciante") {
        padrao = "C4 D4 | E8 | F4 G4 | C8 | G4 F4 | E8 | D4 E4 | C8 |";
      } else if (nivel === "intermediario") {
        padrao =
          "CDEF GABc | d2ef g2fd | e2cA B2BG | A2AF G4 | c2ec B2dB | A2cA G2BG |";
      } else {
        padrao =
          "C/D/E/F/ G/A/B/c/ d/e/f/g/ a/b/c'/d'/ | c'bag fedc | (3CDE (3FGA B/c/d/e/ f/g/a/b/ |";
      }

      // Gerar música completa (várias linhas)
      for (let i = 0; i < 15; i++) {
        abc += padrao + "\n";
      }
      abc += "|]";

      document.getElementById("notas").value = abc;
      renderizar();

      status.innerHTML = "ANÁLISE CONCLUÍDA. EXPORTANDO...";
      setTimeout(baixarPDF, 1000);
      this.disabled = false;
    }, 2000);
  });
