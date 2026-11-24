using System.Collections.Generic;
using System.Diagnostics;

internal static class AiProcs
{
	private static readonly HashSet<Process> live = new HashSet<Process>();

	public static void Add(Process p)
	{
		lock (live)
		{
			live.Add(p);
		}
	}

	public static void Remove(Process p)
	{
		lock (live)
		{
			live.Remove(p);
		}
	}

	public static int KillAll()
	{
		Process[] array;
		lock (live)
		{
			array = new Process[live.Count];
			live.CopyTo(array);
		}
		Process[] array2 = array;
		foreach (Process process in array2)
		{
			try
			{
				if (!process.HasExited)
				{
					using (Process process2 = Process.Start(new ProcessStartInfo("taskkill", "/T /F /PID " + process.Id)
					{
						UseShellExecute = false,
						CreateNoWindow = true
					}))
					{
						process2.WaitForExit(3000);
					}
					if (!process.HasExited)
					{
						process.Kill();
					}
				}
			}
			catch
			{
			}
		}
		return array.Length;
	}
}
