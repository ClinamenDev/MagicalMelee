using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Magical Melee")]
[assembly: AssemblyDescription("Magical Melee offline game")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Launcher
{
    internal static void ExtractGame(Stream game, string destination)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(destination));
        if (File.Exists(destination) && new FileInfo(destination).Length == game.Length)
            return;

        string temporary = destination + "." + Guid.NewGuid().ToString("N") + ".tmp";
        try
        {
            using (var file = File.Create(temporary)) game.CopyTo(file);
            if (File.Exists(destination))
                File.Replace(temporary, destination, null);
            else
            {
                try { File.Move(temporary, destination); }
                catch (IOException) { if (!File.Exists(destination)) throw; }
            }
        }
        finally
        {
            if (File.Exists(temporary)) File.Delete(temporary);
        }
    }

    [STAThread]
    private static void Main()
    {
        try
        {
            const string edgePath = @"Microsoft\Edge\Application\msedge.exe";
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            var folders = new[] {
                Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86),
                Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), local
            };
            string gamePath;
            using (var game = Assembly.GetExecutingAssembly().GetManifestResourceStream("MagicalMelee.Game"))
            {
                string version;
                using (var sha = System.Security.Cryptography.SHA256.Create())
                    version = BitConverter.ToString(sha.ComputeHash(game), 0, 12).Replace("-", "");
                game.Position = 0;
                gamePath = Path.Combine(local, "Magical Melee", version, "Magical Melee.html");
                ExtractGame(game, gamePath);
            }
            foreach (string folder in folders)
            {
                string edge = Path.Combine(folder, edgePath);
                if (!File.Exists(edge)) continue;
                string url = new Uri(gamePath).AbsoluteUri;
                Process.Start(new ProcessStartInfo(edge, "--app=\"" + url + "\"") { UseShellExecute = false });
                return;
            }
            Process.Start(new ProcessStartInfo(gamePath) { UseShellExecute = true });
        }
        catch (Exception error)
        {
            MessageBox.Show("Magical Melee could not open.\n\n" + error.Message,
                "Magical Melee", MessageBoxButtons.OK, MessageBoxIcon.Error);
        }
    }
}
