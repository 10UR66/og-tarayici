param($yol)
Add-Type -AssemblyName System.Windows.Forms,System.Drawing
$b=[System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$r=New-Object System.Drawing.Bitmap $b.Width,$b.Height
$g=[System.Drawing.Graphics]::FromImage($r)
$g.CopyFromScreen($b.Location,[System.Drawing.Point]::Empty,$b.Size)
$r.Save($yol)
