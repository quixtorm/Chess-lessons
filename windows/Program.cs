using System.Reflection;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class Program
{
    [STAThread]
    static void Main()
    {
        ApplicationConfiguration.Initialize();
        Application.Run(new MainForm());
    }
}

class MainForm : Form
{
    const string Host = "knightschool.example"; // virtual host mapped to the local www folder
    readonly WebView2 web = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = Color.FromArgb(0x1d, 0x1f, 0x23) };

    public MainForm()
    {
        Text = "Knight School";
        BackColor = Color.FromArgb(0x1d, 0x1f, 0x23);
        ClientSize = new Size(520, 900);
        MinimumSize = new Size(380, 600);
        StartPosition = FormStartPosition.CenterScreen;
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Controls.Add(web);
        Load += async (_, _) => await Start();
    }

    async Task Start()
    {
        // Progress (localStorage) lives in %LOCALAPPDATA%\KnightSchool\profile and survives updates.
        string root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "KnightSchool");
        string www = Path.Combine(root, "www");
        try
        {
            ExtractApp(www);
            var env = await CoreWebView2Environment.CreateAsync(null, Path.Combine(root, "profile"));
            await web.EnsureCoreWebView2Async(env);
        }
        catch (Exception e)
        {
            MessageBox.Show("Knight School needs Microsoft Edge WebView2 (built into Windows 11).\n\n" + e.Message, "Knight School");
            Close();
            return;
        }
        var cw = web.CoreWebView2;
        cw.SetVirtualHostNameToFolderMapping(Host, www, CoreWebView2HostResourceAccessKind.Allow);
        cw.Settings.AreDevToolsEnabled = false;
        cw.Settings.AreDefaultContextMenusEnabled = false;
        cw.Settings.IsStatusBarEnabled = false;
        cw.DocumentTitleChanged += (_, _) => Text = cw.DocumentTitle;
        cw.Navigate($"https://{Host}/index.html");
    }

    static void ExtractApp(string www)
    {
        if (Directory.Exists(www)) Directory.Delete(www, true); // always the copy bundled in this exe
        var asm = Assembly.GetExecutingAssembly();
        foreach (string name in asm.GetManifestResourceNames().Where(n => n.StartsWith("www/")))
        {
            string path = Path.Combine(www, name.Substring(4).Replace('/', Path.DirectorySeparatorChar));
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            using var src = asm.GetManifestResourceStream(name);
            using var dst = File.Create(path);
            src.CopyTo(dst);
        }
    }
}
