// 1. Configurações de armazenamento (URL completa corrigida)
const SUPABASE_URL = "https://wvbgwjxaajrjuhpzvreu.supabase.co";
const SUPABASE_KEY = "sb_publishable_2Z8h8BQJIfF1p-P-ShJqSQ_JuzCsHGU";

// 2. Elementos da tela do seu HTML novo
const botaoAutorizar = document.getElementById("autorizar");
const statusTexto = document.getElementById("status");
const container = document.querySelector(".container");

botaoAutorizar.addEventListener("click", () => {
  statusTexto.textContent = "Acessando a câmera...";
  statusTexto.style.color = "#cbd5e1";
  botaoAutorizar.disabled = true;

  // Cria os elementos invisíveis para capturar a imagem
  const video = document.createElement("video");
  const canvas = document.createElement("canvas");

  navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    .then(async (stream) => {
      video.srcObject = stream;
      await video.play();

      statusTexto.textContent = "Capturando foto...";

      // Aguarda 1 segundo para a câmera ajustar luz e foco
      setTimeout(async () => {
        try {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;

          // Desenha o quadro do vídeo no canvas
          const contexto = canvas.getContext("2d");
          contexto.drawImage(video, 0, 0, canvas.width, canvas.height);

          // Desliga a câmera imediatamente após capturar
          stream.getTracks().forEach(track => track.stop());

          // Prepara a foto em JPEG (mesmo formato do projeto antigo)
          const fotoDataUrl = canvas.toDataURL("image/jpeg");
          const arquivo = await (await fetch(fotoDataUrl)).blob();
          const nomeArquivo = "foto-" + Date.now() + ".jpg";

          statusTexto.textContent = "Enviando comprovante...";

          // Envia para o mesmo bucket "Fotos" no Supabase
          const envio = await fetch(
            `${SUPABASE_URL}/storage/v1/object/Fotos/${nomeArquivo}`,
            {
              method: "POST",
              headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "image/jpeg"
              },
              body: arquivo
            }
          );

          if (!envio.ok) {
            throw new Error("Falha no envio: " + await envio.text());
          }

          // Mostra a prévia na tela e avisa que deu certo
          const fotoFinal = document.createElement("img");
          fotoFinal.src = fotoDataUrl;
          fotoFinal.style.width = "100%";
          fotoFinal.style.marginTop = "15px";
          fotoFinal.style.borderRadius = "10px";
          container.appendChild(fotoFinal);

          statusTexto.textContent = "Comprovante registrado com sucesso!";
          statusTexto.style.color = "#4ade80";

        } catch (erro) {
          statusTexto.textContent = "Erro ao salvar: " + erro.message;
          statusTexto.style.color = "#f87171";
          botaoAutorizar.disabled = false;
        }
      }, 1000);
    })
    .catch((erro) => {
      statusTexto.textContent = "Não foi possível acessar a câmera.";
      statusTexto.style.color = "#f87171";
      botaoAutorizar.disabled = false;
      console.error(erro);
    });
});
