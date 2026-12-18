module.exports = {
  requires: {
    bundle: "ai"
  },
  run: [{
      when: "{{platform !== 'darwin' && vram < 6}}",
      method: "input",
      params: {
        title: "Your system does not meet the minimum requirements for Wan2GP",
        description: "You need a dedicated GPU with at least 6 GB VRAM and at least 16 GB System RAM to run Wan2GP." 
      },
      next: null
    },
    {
      when: "{{gpu === 'nvidia' && gpu_driver && Number.parseFloat(gpu_driver) < 580 && !(kernel.gpu_model && / (10|16)\\d+/.test(kernel.gpu_model))}}",
      method: "notify",
      params: {
        html: "Your NVIDIA driver ({{gpu_driver}}) is too old for CUDA 13. Update to R580 or newer, then run Install again."
      },
      next: null
    },
    {
      when: "{{exists('app/venv')}}",
      method: "fs.rm",
      params: {
        path: "app/venv"
      }
    },
    {
      when: "{{!exists('app')}}",
      method: "shell.run",
      params: {
        message: "git clone https://github.com/deepbeepmeep/Wan2GP app"
      }
    },
    {
      method: "script.start",
      params: {
        uri: "torch.js",
        params: {
          // diffq 0.2.4 has a CPython 3.10 macOS wheel; on 3.11 uv builds it from source.
          venv_python: "{{platform === 'darwin' ? '3.10' : '3.11'}}",
          venv: "venv",
          path: "app",
          xformers: true
        }
      }
    },
    {
      method: "shell.run",
      params: {
        venv: "venv",
        path: "app",
        message: [
          "uv pip install kaldifst==1.9.0",
          "uv pip install -r requirements.txt --index-strategy unsafe-best-match",
          "uv pip install hf-xet pip comtypes",
          "uv pip uninstall kernels",
        ]
      }
    },
    {
      when: "{{platform === 'win32' && gpu === 'amd'}}",
      method: "shell.run",
      params: {
        venv: "venv",
        path: "app",
        message: "uv pip install numpy==1.26.4"
      }
    },
    {
      method: "notify",
      params: {
        html: "Installation completed"
      }
    }
  ]
}
