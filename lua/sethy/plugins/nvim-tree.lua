return {
  "nvim-tree/nvim-tree.lua",
  dependencies = { "nvim-tree/nvim-web-devicons" },

  config = function()
    local nvimtree = require("nvim-tree")

    -- Tắt netrw để tránh xung đột
    vim.g.loaded_netrw = 1
    vim.g.loaded_netrwPlugin = 1

    -- Setup nvim-tree
    nvimtree.setup({
      hijack_directories = {
        enable = true,
        auto_open = true,
      },
      view = {
        width = 35,
        relativenumber = true,
        side = "left", 
      },
      renderer = {
        indent_markers = { enable = true },
        icons = {
          glyphs = {
            folder = {
              arrow_closed = "▶",
              arrow_open = "▼",
            },
          },
        },
      },
      actions = {
        open_file = {
          window_picker = { enable = false },
        },
      },
      filters = {
        custom = { ".DS_Store" },
      },
      git = { ignore = false },
    })

    -- Keymaps
    local map = vim.keymap.set
    map("n", "<leader>e", "<cmd>NvimTreeToggle<CR>", { desc = "Toggle file explorer" })
    map("n", "<leader>ef", "<cmd>NvimTreeFindFileToggle<CR>", { desc = "Explorer current file" })
    map("n", "<leader>ec", "<cmd>NvimTreeCollapse<CR>", { desc = "Collapse all folders" })
    map("n", "<leader>er", "<cmd>NvimTreeRefresh<CR>", { desc = "Refresh explorer" })
  end,
}